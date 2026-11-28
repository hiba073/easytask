pipeline {
    agent any

    triggers { pollSCM('H/2 * * * *') }

    options { timeout(time: 60, unit: 'MINUTES') }

    environment {
        JAVA_HOME = '/usr/lib/jvm/java-17-openjdk-amd64'
        PATH      = "${JAVA_HOME}/bin:${env.PATH}"
        MAVEN_OPTS = '-Xmx768m'
        IMAGE     = 'ton_vrai_pseudo/easytask'
        TAG       = "${BUILD_NUMBER}"
    }

    stages {
        stage('Checkout') {
            steps { checkout scm }
        }

        stage('Build & Tests') {
            steps { sh 'mvn -B clean verify' }
            post { always { junit 'target/surefire-reports/*.xml' } }
        }

        stage('Docker Build') {
            steps { sh 'docker build -t ${IMAGE}:${TAG} -t ${IMAGE}:latest .' }
        }

        stage('Push Docker Hub') {
            steps {
                withCredentials([usernamePassword(credentialsId: 'dockerhub-creds',
                                                  usernameVariable: 'DH_USER',
                                                  passwordVariable: 'DH_PASS')]) {
                    sh '''
                        echo "$DH_PASS" | docker login -u "$DH_USER" --password-stdin
                        docker push ${IMAGE}:${TAG}
                        docker push ${IMAGE}:latest
                        docker logout
                    '''
                }
            }
        }
    }
}
