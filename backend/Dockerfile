# Node version wahi jo tumhare system pe hai (v22.15.0)
FROM node:22-alpine

# Container ke andar working folder
WORKDIR /app

# Pehle dependencies files copy karo (fast rebuilds ke liye)
COPY package*.json ./

# Dependencies install karo
RUN npm install

# Baaki poora code copy karo
COPY . .

# App jis port pe chalti hai (tumhare .env ya default 5000)
EXPOSE 5000

# Container start hote hi ye chale (entry file src folder ke andar hai)
CMD ["node", "src/server.js"]