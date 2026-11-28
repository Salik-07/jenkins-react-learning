// Pipeline-as-Code: Jenkins reads this file from the repo on every build.
pipeline {
    agent any

    stages {
        stage('Checkout info') {
            steps {
                // Jenkins has already cloned the repo into the workspace ("Declarative: Checkout SCM").
                sh 'git log -1 --oneline'
                sh 'ls -la'
            }
        }
        stage('Hello') {
            steps {
                echo "Building commit ${env.GIT_COMMIT} from ${env.GIT_BRANCH}"
            }
        }
    }
}
