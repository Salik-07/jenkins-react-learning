// Pipeline-as-Code: Jenkins reads this file from the repo on every build.
pipeline {
    // Every stage runs inside a throwaway Node.js container, not on the Jenkins controller.
    // Exact version pinned: every build gets the same Node, npm and Alpine (needs the Docker Pipeline plugin).
    agent {
        docker { image 'node:22.23.5-alpine3.24' }
    }

    // Automatic trigger: GitHub sends a webhook on every push (relayed by the smee container),
    // and Jenkins checks the repo once and builds if there's a new commit. No more polling.
    // Jenkins registers triggers when it runs this file, so the change applies after one build.
    triggers {
        githubPush()
    }

    // Stages run in order. The first command that exits non-zero fails its stage,
    // and every stage after it is skipped (fail fast).
    stages {
        stage('Install') {
            steps {
                sh 'node -v && npm -v'
                // Exact versions from package-lock.json, starting from an empty node_modules.
                sh 'npm ci'
            }
        }
        stage('Lint') {
            steps {
                sh 'npm run lint'
                sh 'npm run format:check'
            }
        }
        stage('Type-check') {
            steps {
                sh 'npm run typecheck'
            }
        }
        stage('Test') {
            steps {
                sh 'npm test'
            }
        }
        stage('Build') {
            steps {
                sh 'npm run build'
            }
        }
    }
}
