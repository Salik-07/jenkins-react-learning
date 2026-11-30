// Pipeline-as-Code: Jenkins reads this file from the repo on every build.
pipeline {
    // Every stage runs inside a throwaway Node.js container, not on the Jenkins controller.
    // Exact version pinned: every build gets the same Node, npm and Alpine (needs the Docker Pipeline plugin).
    agent {
        docker { image 'node:22.23.5-alpine3.24' }
    }

    // Automatic trigger: every 2 minutes Jenkins asks GitHub whether main has a new commit,
    // and builds only if it does. "H" spreads jobs over the interval so they don't all poll at once.
    // Jenkins registers this trigger when it runs this file, so one manual build is needed first.
    triggers {
        pollSCM('H/2 * * * *')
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
