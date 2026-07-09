const { io } = require("socket.io-client");

const socket = io("http://localhost:5000", {

    auth: {

        token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImM3NTQyYWJkLTZlMWMtNDcxYS04MmQyLTExMmNiZDg2OTMzOSIsInVzZXJuYW1lIjoiYXJwaXQiLCJpYXQiOjE3ODMzMzY1MTUsImV4cCI6MTc4Mzk0MTMxNX0.Hj3znu5chKBcis4Ax3cm2Wj-6rvczjDXFuQsBYnGnMw"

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

});

socket.on("calling", (data) => {

    console.log("☎ Calling...");

    console.log(data);

});

socket.on("call-failed", (data) => {

    console.log("❌ Call Failed");

    console.log(data);

});

setTimeout(() => {

    socket.emit("call-user", {

        receiverId: "6f5890e4-0e98-497c-9a6d-851dd8b2977a"

    });

}, 3000);

socket.on("call-accepted", (data) => {

    console.log("✅ Call Accepted");

    console.log(data);

    setTimeout(() => {

        socket.emit("offer", {

            receiverId: "6f5890e4-0e98-497c-9a6d-851dd8b2977a",

            offer: {

                type: "offer",

                sdp: "dummy-sdp"

            }

        });

    }, 1000);

});

socket.on("call-rejected", (data) => {

    console.log("❌ Call Rejected");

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