pipeline {
    agent any

    parameters {
        booleanParam(name: 'RUN_SONAR', defaultValue: false, description: 'Lancer le test du token et analyse SonarQube Cloud')
    }

    triggers {
        pollSCM('H/2 * * * *')
    }

    options {
        timeout(time: 60, unit: 'MINUTES')
    }

    environment {
        JAVA_HOME  = '/usr/lib/jvm/java-17-openjdk-amd64'
        PATH       = "${JAVA_HOME}/bin:${env.PATH}"
        MAVEN_OPTS = '-Xmx768m'
        IMAGE      = 'hibakabboura/easytask'
        TAG        = "${BUILD_NUMBER}"
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Test SonarCloud Token') {
            when { expression { params.RUN_SONAR } }
            steps {
                withCredentials([string(
                    credentialsId: 'sonarcloud-token',
                    variable: 'SONAR_TOKEN'
                )]) {
                    sh '''
                        RESPONSE_FILE=$(mktemp)
                        trap 'rm -f "$RESPONSE_FILE"' EXIT

                        HTTP_CODE=$(curl -sS \
                          -o "$RESPONSE_FILE" \
                          -w "%{http_code}" \
                          -H "Authorization: Bearer $SONAR_TOKEN" \
                          https://api.sonarcloud.io/analysis/engine)

                        echo "SonarCloud API HTTP Status: $HTTP_CODE"

                        if [ "$HTTP_CODE" = "200" ]; then
                            echo "SonarCloud API authentication accepted."
                        else
                            echo "SonarCloud API returned an error:"
                            head -c 1000 "$RESPONSE_FILE"
                            echo
                            exit 1
                        fi
                    '''
                }
            }
        }

        stage('Build & Tests') {
            steps {
                sh 'mvn -B clean verify'
            }
            post {
                always {
                    junit 'target/surefire-reports/*.xml'
                }
            }
        }

        stage('SonarQube Analysis') {
            when { expression { params.RUN_SONAR } }
            steps {
                withEnv([
                    'JAVA_HOME=/usr/lib/jvm/temurin-21-jre-amd64',
                    "PATH=/usr/lib/jvm/temurin-21-jre-amd64/bin:${env.PATH}"
                ]) {
                    withCredentials([string(
                        credentialsId: 'sonarcloud-token',
                        variable: 'SONAR_TOKEN'
                    )]) {
                        sh '''
                            java -version

                            mvn -B org.sonarsource.scanner.maven:sonar-maven-plugin:5.5.0.6356:sonar \
                              -Dsonar.organization=hiba073 \
                              -Dsonar.projectKey=hiba073_easytask \
                              -Dsonar.host.url=https://sonarcloud.io \
                              -Dsonar.token="$SONAR_TOKEN" \
                              -Dsonar.scanner.skipJreProvisioning=true \
                              -Dsonar.coverage.jacoco.xmlReportPaths=target/site/jacoco/jacoco.xml
                        '''
                    }
                }
            }
        }

        stage('Docker Build') {
            steps {
                sh 'docker build -t ${IMAGE}:${TAG} -t ${IMAGE}:latest .'
            }
        }

        stage('Trivy Scan') {
            steps {
                sh '''
                    docker run --rm -v /var/run/docker.sock:/var/run/docker.sock -v trivy-cache:/root/.cache/ \
                        aquasec/trivy:latest image --timeout 20m --no-progress --scanners vuln --severity HIGH,CRITICAL ${IMAGE}:${TAG} > trivy-report.txt
                    cat trivy-report.txt
                    docker run --rm -v /var/run/docker.sock:/var/run/docker.sock -v trivy-cache:/root/.cache/ \
                        aquasec/trivy:latest image --timeout 20m --no-progress --scanners vuln --severity CRITICAL --ignore-unfixed --exit-code 1 ${IMAGE}:${TAG}
                '''
            }
        }

        stage('Push Docker Hub') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'dockerhub-creds',
                    usernameVariable: 'DH_USER',
                    passwordVariable: 'DH_PASS'
                )]) {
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

    post {
        always {
            archiveArtifacts artifacts: 'trivy-report.txt', allowEmptyArchive: true
        }
    }
}
