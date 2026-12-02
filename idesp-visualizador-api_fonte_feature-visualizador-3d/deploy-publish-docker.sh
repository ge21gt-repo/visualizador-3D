mvn clean install -DskipTests
docker build -t visualizador-mapa-api .

docker-compose up -d
