// Pipeline-as-Code: Jenkins reads this file from the repo on every build.
// It runs as a Multibranch Pipeline: every branch gets its own job, built from its own copy of this file.
pipeline {
    // The build itself runs on the Jenkins machine (one executor and one workspace, where the code is
    // checked out). Each group of stages below then picks its own container (Docker Pipeline plugin),
    // so Node, npm and the browsers are never installed on Jenkins.
    // Not a Docker agent here: everything inside it would run in that container, including Jenkins'
    // own `docker` commands for the next container, and a Node image has no Docker CLI.
    agent any

    // Pushes and PRs already start builds through the GitHub webhook, so they need no trigger here.
    // The only trigger is a nightly build of main. It catches problems that appear without any code
    // change, like a new security issue in a dependency. Other branches get '' (no schedule).
    // 'H 2 * * *' = every day at 2 AM UTC. 'H' lets Jenkins pick the minute, so jobs don't all start together.
    triggers {
        cron(env.BRANCH_NAME == 'main' ? 'H 2 * * *' : '')
    }

    // Stages run in order (except inside 'parallel'). The first command that exits non-zero fails its
    // stage, and every stage after it is skipped (fail fast).
    stages {
        // Every push: install, check and build, all in one throwaway Node.js container.
        stage('Node') {
            // Exact version pinned: every build gets the same Node, npm and Alpine.
            // reuseNode true: the container works in the workspace of the agent above.
            agent {
                docker {
                    image 'node:22.23.5-alpine3.24'
                    reuseNode true
                }
            }
            stages {
                stage('Install') {
                    steps {
                        // BRANCH_NAME is set by the Multibranch Pipeline (e.g. 'main', 'feature/login').
                        echo "Building branch ${env.BRANCH_NAME}"
                        sh 'node -v && npm -v'
                        // Exact versions from package-lock.json, starting from an empty node_modules.
                        sh 'npm ci'
                    }
                }
                // Lint, Type-check and Test don't depend on each other, so they run at the same time.
                // The stage ends when the slowest one ends; if any of them fails, Build and Deploy are skipped.
                // They share one container and one workspace, so each writes its own files in reports/.
                stage('Checks') {
                    // failFast false (the default, written out to show the choice): when one check fails, the
                    // others still finish, so one build shows every problem and every report.
                    // failFast true would stop them at once: worth it only when the checks are slow.
                    failFast false
                    parallel {
                        stage('Lint') {
                            steps {
                                // Checks the code. Any warning fails this stage. Problems are shown in the log.
                                sh 'npm run lint'
                                sh 'npm run format:check'
                            }
                            post {
                                always {
                                    // Runs oxlint again and saves the results to an XML file for the report below.
                                    // returnStatus: true = don't fail on this command; `npm run lint` already decided pass/fail.
                                    sh script: 'mkdir -p reports && npx oxlint --format checkstyle > reports/oxlint-checkstyle.xml',
                                        returnStatus: true
                                    // Shows an "oxlint" page on the build: each problem with its file and line (Warnings NG plugin).
                                    recordIssues enabledForFailure: true,
                                        tools: [checkStyle(id: 'oxlint', name: 'oxlint', pattern: 'reports/oxlint-checkstyle.xml')]
                                }
                            }
                        }
                        stage('Type-check') {
                            steps {
                                sh 'npm run typecheck'
                            }
                        }
                        stage('Test') {
                            steps {
                                // The same tests as `npm test`, plus a JUnit XML report (reports/junit.xml) and code
                                // coverage (reports/coverage/). The coverage quality gate lives in vite.config.ts:
                                // below a threshold, Vitest exits 1, so this stage fails and nothing after it runs.
                                sh 'npm run test:ci'
                            }
                            post {
                                // 'always': read the reports even when tests fail; that's when we need them most.
                                // The junit step (JUnit plugin) shows the results on the build page, with a trend graph
                                // and the name and error of each failed test. A failing test still fails this stage
                                // (red, not yellow), so a build with broken tests never reaches Deploy.
                                always {
                                    junit 'reports/junit.xml'
                                    // Coverage plugin: a Coverage page per build (each source file, line by line)
                                    // and a coverage trend on the job page. It only reports; Vitest is the gate.
                                    // enabledForFailure: by default it skips red builds, but when the gate fails, the
                                    // report is exactly what shows which lines lost their tests.
                                    recordCoverage enabledForFailure: true,
                                        tools: [[parser: 'COBERTURA', pattern: 'reports/coverage/cobertura-coverage.xml']]
                                }
                            }
                        }
                    }
                }
                stage('Build') {
                    steps {
                        sh 'npm run build'
                    }
                }
            }
        }
        // Slower or external checks that don't need to run on every push: they run in the nightly
        // build, or when someone clicks Build Now. Push and PR builds skip them to stay fast.
        stage('Nightly checks') {
            when {
                // Decide before starting the container below, so push builds don't start it for nothing.
                beforeAgent true
                anyOf {
                    triggeredBy 'TimerTrigger'
                    triggeredBy cause: 'UserIdCause'
                }
            }
            // A second container: the official Playwright image (Ubuntu, with the browsers installed).
            // Its version must match @playwright/test in package.json exactly, or Playwright can't find
            // its browsers. reuseNode true: same workspace, so dist/ from Build is here.
            // --ipc=host: Chromium needs more shared memory than Docker's default 64 MB.
            agent {
                docker {
                    image 'mcr.microsoft.com/playwright:v1.65.2-noble'
                    reuseNode true
                    args '--ipc=host'
                }
            }
            // Playwright checks CI: one retry per failed test, test.only not allowed (playwright.config.ts).
            environment {
                CI = 'true'
            }
            stages {
                stage('Audit') {
                    steps {
                        // Fails if any dependency has a known high or critical vulnerability.
                        sh 'npm audit --audit-level=high'
                    }
                }
                // A real browser (Playwright) clicks through the production build from the Build stage.
                stage('E2E') {
                    steps {
                        // npm ci again: node_modules from the Alpine container holds Alpine builds of
                        // Vite's native parts (rolldown, lightningcss), which don't run on Ubuntu.
                        sh 'npm ci'
                        sh 'npm run test:e2e'
                    }
                    post {
                        // Only when E2E fails: keep the HTML report, the traces and the screenshots with
                        // the build (Build Artifacts). A green run has nothing to look at, so nothing is kept.
                        failure {
                            archiveArtifacts artifacts: 'playwright-report/**, test-results/**',
                                allowEmptyArchive: true
                        }
                    }
                }
            }
        }
        // Every branch runs the checks above; only main goes further.
        // On other branches this stage shows as skipped. The real deploy replaces the echo in task 5.4.
        // The nightly build doesn't deploy: nothing changed, it only checks.
        // An echo needs no container, so this stage runs on the Jenkins machine itself.
        stage('Deploy') {
            when {
                branch 'main'
                not { triggeredBy 'TimerTrigger' }
            }
            steps {
                echo 'main only: this is where staging deploys will run (task 5.4).'
            }
        }
    }
}
