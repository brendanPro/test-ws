const server = Bun.serve({
  port: process.env.PORT || 3001,
  fetch(req, server) {
    const url = new URL(req.url);
    
    // Try to upgrade to WebSocket and get the username from the cookies
    const cookies = req.headers.get("cookie");
    const username = getUsernameFromCookies(cookies);
    const success = server.upgrade(req, { data: { username } });
    if (success) return undefined;

    // Serve static files
    const path = url.pathname;
    
    if (path === "/") {
      return new Response(Bun.file("public/index.html"));
    }
    
    if (path === "/styles.css") {
      return new Response(Bun.file("public/styles.css"), {
        headers: { "Content-Type": "text/css" },
      });
    }
    
    if (path === "/app.js") {
      return new Response(Bun.file("public/app.js"), {
        headers: { "Content-Type": "application/javascript" },
      });
    }

    return new Response("Not found", { status: 404 });
  },
  websocket: {
    // TypeScript: specify the type of ws.data like this
    data: {} as { username: string },

    open(ws) {
      const msg = `${ws.data.username} has entered the chat`;
      ws.subscribe("the-group-chat");
      server.publish("the-group-chat", msg);
    },
    message(ws, message) {
      // the server re-broadcasts incoming messages to everyone
      server.publish("the-group-chat", `${ws.data.username}: ${message}`);
    },
    close(ws) {
      const msg = `${ws.data.username} has left the chat`;
      server.publish("the-group-chat", msg);
      ws.unsubscribe("the-group-chat");
    },
  },
});

console.log(`Listening on ${server.hostname}:${server.port}`);

function getUsernameFromCookies(cookies: string | null): string {
  if (!cookies) {
    return `Guest-${Math.random().toString(36).substring(2, 8)}`;
  }

  // Parse cookies and look for username
  const cookieArray = cookies.split(";").map((c) => c.trim());
  for (const cookie of cookieArray) {
    const [name, value] = cookie.split("=");
    if (name === "username") {
      return decodeURIComponent(value);
    }
  }

  // If no username cookie found, generate a guest name
  return `Guest-${Math.random().toString(36).substring(2, 8)}`;
}
