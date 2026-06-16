// const myvideoContainer = document.getElementById('myvideo-container');
// const myvideoElement = document.getElementById('myvideo');

// myvideoContainer.addEventListener('click', () => {
//     if (myvideoElement.paused) {
//         myvideoElement.play();
//     } else {
//         myvideoElement.pause();
//     }
// });

// myvideoElement.addEventListener('play', () => {
//     myvideoContainer.classList.add('playing');
//     myvideoContainer.classList.remove('paused');
// });

// myvideoElement.addEventListener('pause', () => {
//     myvideoContainer.classList.add('paused');
//     myvideoContainer.classList.remove('playing');
// });

// myvideoElement.addEventListener('ended', () => {
//     myvideoContainer.classList.remove('playing');
//     myvideoContainer.classList.add('paused');
// });

// // Initialize the state based on whether the video is paused or playing
// if (myvideoElement.paused) {
//     myvideoContainer.classList.add('paused');
// } else {
//     myvideoContainer.classList.add('playing');
// }





// //grap the Dom elements
// const myVideoContainer = document.getElementById('myVideoContainer');
// const myVideoElement = document.getElementById('myVideo');

// myVideoContainer.addEventListener('click', () => {
//     navigator.mediaDevices.getUserMedia({ 
//         video: true,// { video: { deviceId: { exact: 'your-device-id-here' } } } to select specific device
//     })
//     .then((stream) => {
//         myVideoElement.srcObject = stream;
//         // myVideoElement.play();
//         // console.log(stream);
//         // getVideoIDs();
//     })
//     .catch((error) => {
//         console.error('Error accessing media devices.', error);
//         getVideoIDs();
//     });
// })


// function getVideoIDs(){
//     navigator.mediaDevices.enumerateDevices()
//     .then((deviceArray)=>{
//         deviceArray.forEach((device)=>{
//             console.log(device);
//         })
//     });
// }



const socket = io();

const roomInput = document.getElementById("roomId");
const joinBtn = document.getElementById("joinBtn");

const localVideo =
    document.getElementById("localVideo");

const remoteVideo =
    document.getElementById("remoteVideo");

let localStream;
let peerConnection;

let roomId;

const configuration = {
    iceServers: [
        {
            urls: "stun:stun.l.google.com:19302"
        }
    ]
};

joinBtn.onclick = async () => {

    roomId = roomInput.value;

    socket.emit("join-room", roomId);

    localStream =
        await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: true
        });

    localVideo.srcObject = localStream;

    createPeerConnection();
};

function createPeerConnection() {

    peerConnection =
        new RTCPeerConnection(configuration);

    localStream
        .getTracks()
        .forEach(track => {

            peerConnection.addTrack(
                track,
                localStream
            );
        });

    peerConnection.ontrack = event => {

        remoteVideo.srcObject =
            event.streams[0];
    };

    peerConnection.onicecandidate = event => {

        if (event.candidate) {

            socket.emit("ice-candidate", {
                roomId,
                candidate: event.candidate
            });
        }
    };
}



socket.on("user-joined", async () => {

    console.log("User Joined");

    const offer = await peerConnection.createOffer();

    await peerConnection.setLocalDescription(offer);

    socket.emit("offer", {
        roomId,
        offer
    });
});



socket.on("offer", async (offer) => {

    console.log("Offer Received");

    await peerConnection.setRemoteDescription(
        new RTCSessionDescription(offer)
    );

    const answer = await peerConnection.createAnswer();

    await peerConnection.setLocalDescription(answer);

    socket.emit("answer", {
        roomId,
        answer
    });
});



socket.on("answer", async (answer) => {

    console.log("Answer Received");

    await peerConnection.setRemoteDescription(
        new RTCSessionDescription(answer)
    );
});


socket.on("ice-candidate", async (candidate) => {

    try {

        await peerConnection.addIceCandidate(
            new RTCIceCandidate(candidate)
        );

    } catch(err) {

        console.error(
            "Error adding candidate",
            err
        );
    }
});