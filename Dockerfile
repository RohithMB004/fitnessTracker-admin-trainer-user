FROM node:18 AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY server/package.json server/
COPY client/package.json client/
RUN npm install
COPY . .
RUN npm run build

FROM node:18 AS production
WORKDIR /app
ENV NODE_ENV=production
ENV MONGODB_URI=mongodb://mongo:27017/fitness-tracker
COPY --from=build /app/server ./server
COPY --from=build /app/client/build ./client/build
COPY --from=build /app/server/node_modules ./server/node_modules
COPY --from=build /app/package.json ./
RUN mkdir -p /app/uploads
EXPOSE 3001
CMD ["node", "server/server.js"]
