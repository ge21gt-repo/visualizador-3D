FROM node:alpine

WORKDIR /app

RUN npm install -g yarn

COPY . .

RUN yarn add yarn-recursive \
	&& yarn yarn-recursive install --production=false \
	&& yarn cache clean

EXPOSE 5173
# RUN yarn build

ENTRYPOINT ["yarn", "vite", "--base=/mapas3d", "--host"]
