pipeline {
    agent any

    triggers {
        pollSCM('H/2 * * * *')
    }

    options {
        timeout(time: 60, unit: 'MINUTES')
    }

    environment {
        JAVA_HOME = '/usr/lib/jvm/java-17-openjdk-amd64'
        PATH = "${JAVA_HOME}/bin:${env.PATH}"
        MAVEN_OPTS = '-Xmx768m'
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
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

        stage('Run EasyTask Application') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'easytask-db',
                        usernameVariable: 'DB_USER',
                        passwordVariable: 'DB_PASSWORD'
                    )
                ]) {
                    sh '''
                        export DB_HOST=localhost
                        export DB_PORT=3306
                        export DB_NAME=easytask

                        if [ -f "$WORKSPACE/easytask.pid" ]; then
                            OLD_PID=$(cat "$WORKSPACE/easytask.pid")

                            if kill -0 "$OLD_PID" 2>/dev/null; then
                                echo "Stopping previous EasyTask instance..."
                                kill "$OLD_PID"
                                sleep 3
                            fi

                            rm -f "$WORKSPACE/easytask.pid"
                        fi

                        if (echo > /dev/tcp/127.0.0.1/8080) >/dev/null 2>&1; then
                            echo "Port 8080 is already occupied."
                            echo "Stop the manually running application first."
                            exit 1
                        fi

                        JENKINS_NODE_COOKIE=dontKillMe nohup java -jar \
                            target/easytask-1.0.0.jar \
                            > "$WORKSPACE/easytask.log" 2>&1 &

                        echo $! > "$WORKSPACE/easytask.pid"

                        for i in $(seq 1 30); do
                            if (echo > /dev/tcp/127.0.0.1/8080) >/dev/null 2>&1; then
                                echo "EasyTask started successfully!"
                                exit 0
                            fi
                            sleep 2
                        done

                        echo "Application failed to start."
                        cat "$WORKSPACE/easytask.log"
                        exit 1
                    '''
                }
            }
        }
    }

    post {
        success {
            echo 'Build successful. EasyTask is running on port 8080.'
        }
        failure {
            echo 'Build failed. Check Console Output.'
        }
    }
}
