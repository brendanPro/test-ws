# Deployment Guide - Koyeb

## Deploy to Koyeb

Koyeb is a serverless platform with excellent support for WebSockets and Bun applications.

### Prerequisites
- GitHub account (to connect your repository)
- Koyeb account: https://app.koyeb.com/auth/signup

### Method 1: Deploy from GitHub (Recommended)

1. **Push your code to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```

2. **Deploy on Koyeb**
   - Go to https://app.koyeb.com
   - Click **Create App**
   - Select **GitHub** as the deployment method
   - Choose your repository
   - Configure the app:
     - **Builder**: Docker
     - **Dockerfile**: Use the default `Dockerfile`
     - **Port**: 3001
     - **Instance type**: Select "Nano" (free tier)
     - **Region**: Choose the closest to your users
   - Click **Deploy**

3. **Your app is live!**
   - Koyeb will provide a URL like: `https://your-app-name.koyeb.app`
   - WebSocket connections will work automatically with wss://

### Method 2: Deploy with Koyeb CLI

1. **Install Koyeb CLI**
   ```bash
   # macOS
   brew install koyeb/tap/koyeb-cli
   
   # Linux/macOS alternative
   curl -fsSL https://cli.koyeb.com/install.sh | sh
   ```

2. **Login**
   ```bash
   koyeb login
   ```

3. **Create and deploy**
   ```bash
   koyeb app create stage-chat
   
   koyeb service create stage-chat-service \
     --app stage-chat \
     --git github.com/YOUR_USERNAME/YOUR_REPO \
     --git-branch main \
     --ports 3001:http \
     --routes /:3001 \
     --instance-type nano
   ```

### Configuration Details

**Environment Variables**: None required (PORT is automatically set by Koyeb)

**Health Checks**: Koyeb automatically monitors your app

**Scaling**: 
- Free tier: 1 nano instance
- Can scale up as needed

---

## Cost

**Koyeb Free Tier includes:**
- 1 Nano instance (2 vCPU, 1GB RAM)
- 100GB bandwidth/month
- Free SSL certificates
- Perfect for your chat app!

---

## Troubleshooting

### Build fails
- Check that all files are committed to Git
- Verify Dockerfile is in the root directory
- Check build logs in Koyeb dashboard

### WebSocket connection fails
- Koyeb automatically supports WebSocket
- Make sure you're using the provided HTTPS URL
- The app auto-detects wss:// for secure connections

### App won't start
- Check the logs in Koyeb dashboard
- Verify port 3001 is configured correctly
- Ensure Dockerfile has correct CMD

---

## Useful Commands

- **View logs**: Check the Koyeb dashboard
- **Redeploy**: Push to GitHub or use `koyeb service redeploy <service-id>`
- **Check status**: `koyeb service list`
- **Update config**: Use the Koyeb dashboard

---

## Alternative: Deploy from Local Docker Image

If you prefer not to use GitHub:

1. **Build and push to Docker Hub**
   ```bash
   docker build -t your-dockerhub-username/stage-chat .
   docker push your-dockerhub-username/stage-chat
   ```

2. **Deploy on Koyeb**
   - Select **Docker** as deployment method
   - Enter: `your-dockerhub-username/stage-chat`
   - Configure port 3001
   - Deploy!

---

## Next Steps After Deployment

1. Test your live app at the Koyeb-provided URL
2. Open multiple browser tabs to test multi-user chat
3. (Optional) Add a custom domain in Koyeb settings
4. (Optional) Set up automatic deployments on Git push

Your chat app will be live with automatic HTTPS and WebSocket support! 🚀
