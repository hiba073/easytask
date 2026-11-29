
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
                        set -eu

                        export DB_HOST=localhost
                        export DB_PORT=3306
                        export DB_NAME=easytask

                        PID_FILE="$JENKINS_HOME/easytask.pid"
                        LOG_FILE="$JENKINS_HOME/easytask.log"

                        cd "$WORKSPACE"

                        echo "Checking port 8080..."

                        PIDS=$(lsof -t -iTCP:8080 -sTCP:LISTEN 2>/dev/null || true)

                        for PID in $PIDS; do
                            CMDLINE=$(tr '\\0' ' ' < "/proc/$PID/cmdline" 2>/dev/null || true)
                            PROCESS_DIR=$(readlink -f "/proc/$PID/cwd" 2>/dev/null || true)

                            case "$CMDLINE" in
                                *"target/easytask-1.0.0.jar"*)
                                    if [ "$PROCESS_DIR" = "$WORKSPACE" ]; then
                                        echo "Stopping previous EasyTask process: $PID"
                                        kill "$PID"

                                        for i in $(seq 1 20); do
                                            if ! kill -0 "$PID" 2>/dev/null; then
                                                break
                                            fi
                                            sleep 1
                                        done

                                        if kill -0 "$PID" 2>/dev/null; then
                                            echo "Process did not stop. Forcing shutdown..."
                                            kill -9 "$PID"
                                            sleep 2
                                        fi
                                    else
                                        echo "Java process belongs to another directory."
                                        echo "Refusing to stop it."
                                        exit 1
                                    fi
                                    ;;
                                *)
                                    echo "Port 8080 is occupied by another process:"
                                    echo "$CMDLINE"
                                    echo "Refusing to stop an unknown process."
                                    exit 1
                                    ;;
                            esac
                        done

                        PIDS=$(lsof -t -iTCP:8080 -sTCP:LISTEN 2>/dev/null || true)

                        if [ -n "$PIDS" ]; then
                            echo "Port 8080 is still occupied."
                            exit 1
                        fi

                        rm -f "$PID_FILE"

                        echo "Starting EasyTask..."

                        JENKINS_NODE_COOKIE=dontKillMe nohup java -jar \
                            target/easytask-1.0.0.jar \
                            > "$LOG_FILE" 2>&1 &

                        APP_PID=$!
                        echo "$APP_PID" > "$PID_FILE"

                        for i in $(seq 1 30); do
                            if curl -fsS http://127.0.0.1:8080/ >/dev/null 2>&1; then
                                echo "EasyTask started successfully!"
                                echo "Application PID: $APP_PID"
                                exit 0
                            fi

                            if ! kill -0 "$APP_PID" 2>/dev/null; then
                                echo "Application process stopped unexpectedly."
                                cat "$LOG_FILE"
                                exit 1
                            fi

                            sleep 2
                        done

                        echo "Application did not respond in time."
                        cat "$LOG_FILE"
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
