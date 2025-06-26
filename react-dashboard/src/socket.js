import Echo from "laravel-echo";
import io from "socket.io-client";

window.io = io;

const echo = new Echo({
    broadcaster: "socket.io",
    host: "http://localhost:6001", // replace with your backend URL + port
    transports: ['websocket'],
    forceTLS: false,
    auth: {
        headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
    },
});

export default echo;
