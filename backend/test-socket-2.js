const { io } = require("socket.io-client");

const socket = io("http://localhost:5000", {

    auth: {

        token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZmNTg5MGU0LTBlOTgtNDk3Yy05YTZkLTg1MWRkOGIyOTc3YSIsInVzZXJuYW1lIjoiYWtzaGFyYSIsImlhdCI6MTc4MzMzNzAxOSwiZXhwIjoxNzgzOTQxODE5fQ.lby7e6FwJccqdoWKXC_NjtPsTxTCC7ejiGpJS6s3Yow"

    }

});

socket.on("connect", () => {

    console.log("✅ Connected");

    console.log("Socket ID:", socket.id);

});

socket.on("connect_error", (error) => {

    console.log("❌ Connection Failed");

    console.log(error.message);

});

socket.on("disconnect", () => {

    console.log("Disconnected");

});

socket.on("user-online", (data) => {

    console.log("🟢 Online");

    console.log(data);

});

socket.on("user-offline", (data) => {

    console.log("⚪ Offline");

    console.log(data);

});

socket.on("incoming-call", (data) => {

    console.log("📞 Incoming Call");

    console.log(data);

    setTimeout(() => {

        socket.emit("accept-call");

    }, 3000);

});

socket.on("calling", (data) => {

    console.log("☎ Calling...");

    console.log(data);

});

socket.on("call-failed", (data) => {

    console.log("❌ Call Failed");

    console.log(data);

});

socket.on("offer", (data) => {

    console.log("📨 Offer Received");

    console.log(data);

});

socket.on("answer", (data) => {

    console.log("📨 Answer Received");

    console.log(data);

});

socket.on("ice-candidate", (data) => {

    console.log("🧊 ICE Candidate");

    console.log(data);

});