# EasyTask

Application web de gestion de tâches (CRUD et tableau de bord) avec une chaîne CI/CD sécurisée DevSecOps.

## Architecture

    GitHub -> Jenkins -> Maven (build + tests) -> SonarQube -> Dependency-Check
           -> Docker build -> Trivy -> Docker Hub -> Minikube -> OWASP ZAP

- Backend : Java 17, Spring Boot, Spring Data JPA, API REST (`/api/tasks`)
- Base de données : MySQL 8
- Frontend : HTML, CSS, JavaScript (Dashboard et Mes tâches)
- Conteneurisation : Docker, Docker Compose
- Orchestration : Kubernetes (Minikube)

## Variables d'environnement

Aucun secret n'est stocké dans le code. Copier `.env.example` vers `.env` et renseigner :
`DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_ROOT_PASSWORD`.

## Exécution locale

    export DB_USER=easytask_user
    export DB_PASSWORD='votre_mot_de_passe'
    mvn spring-boot:run

Application : http://localhost:8080/index.html

## Tests

    mvn clean verify

## Docker

    mvn clean package -DskipTests
    docker compose up -d --build

## Kubernetes

    kubectl apply -f k8s/mysql.yaml
    kubectl apply -f k8s/app.yaml

## Pipeline CI/CD

Le `Jenkinsfile` décrit les étapes : checkout, build et tests, SonarQube, Dependency-Check,
build Docker, scan Trivy, publication Docker Hub, déploiement Minikube, OWASP ZAP.

## Auteur

Hiba Kabboura, ISET Kairouan, Licence Informatique (RSI)
cat > README.md << 'EOF'
# EasyTask


Application web de gestion de tâches (CRUD et tableau de bord) avec une chaîne CI/CD sécurisée DevSecOps.

## Architecture


    GitHub -> Jenkins -> Maven (build + tests) -> SonarQube -> Dependency-Check
           -> Docker build -> Trivy -> Docker Hub -> Minikube -> OWASP ZAP

- Backend : Java 17, Spring Boot, Spring Data JPA, API REST (`/api/tasks`)
- Base de données : MySQL 8
- Frontend : HTML, CSS, JavaScript (Dashboard et Mes tâches)
- Conteneurisation : Docker, Docker Compose
- Orchestration : Kubernetes (Minikube)

## Variables d'environnement


Aucun secret n'est stocké dans le code. Copier `.env.example` vers `.env` et renseigner :
`DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_ROOT_PASSWORD`.

## Exécution locale


    export DB_USER=easytask_user
    export DB_PASSWORD='votre_mot_de_passe'
    mvn spring-boot:run

Application : http://localhost:8080/index.html

## Tests


    mvn clean verify

## Docker


    mvn clean package -DskipTests
    docker compose up -d --build

## Kubernetes


    kubectl apply -f k8s/mysql.yaml
    kubectl apply -f k8s/app.yaml

## Pipeline CI/CD


Le `Jenkinsfile` décrit les étapes : checkout, build et tests, SonarQube, Dependency-Check,
build Docker, scan Trivy, publication Docker Hub, déploiement Minikube, OWASP ZAP.

## Auteur


Hiba Kabboura, ISET Kairouan, Licence Informatique (dsi)
