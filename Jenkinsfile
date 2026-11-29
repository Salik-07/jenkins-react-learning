// Pipeline-as-Code: Jenkins reads this file from the repo on every build.
pipeline {
    // Every stage runs inside a throwaway Node.js container, not on the Jenkins controller.
    // Exact version pinned: every build gets the same Node, npm and Alpine (needs the Docker Pipeline plugin).
    agent {
        docker { image 'node:22.23.5-alpine3.24' }
    }

    stages {
        stage('Environment') {
            steps {
                sh 'node -v'
                sh 'npm -v'
                sh 'cat /etc/alpine-release'
                // The workspace (the cloned repo) is shared into the container.
                sh 'ls'
            }
        }
        stage('Hello') {
            steps {
                echo "Building commit ${env.GIT_COMMIT} from ${env.GIT_BRANCH}"
            }
        }
    }
}
