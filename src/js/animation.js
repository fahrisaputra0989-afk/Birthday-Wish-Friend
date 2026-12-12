//jshint esversion:6

const button = document.querySelector(".btn"),
  darkroom = document.querySelector(".darkroom"),
  giftroom = document.querySelector(".giftroom"),
  hallway = document.querySelector(".hallway"),
  room = document.querySelector(".empty-room"),
  flash = document.querySelector(".flash");

// These are the text elements that hold messages to be displayed in the respective screes

const blackText = document.querySelectorAll(".bb-text"), // msgs in the dark room scene
  giftText = document.querySelectorAll(".gift-text"), // msgs in the gift scene
  hallText = document.querySelectorAll(".hall-text"), // msgs in the hallway scene
  roomText = document.querySelectorAll(".room-text"), // msgs in empty room scene
  CTAtext = document.querySelector(".btn-ref");

//Elements in the card page

const frames = document.querySelectorAll(".frame"),
  msgWindow = document.querySelector(".scroll"), // this one has the message frame in [0] and card fram in [1]
  msg = document.querySelector(".text"); // the Message para

//Sfx files

const light = document.querySelector(".switch-aud"),
  blast = document.querySelector(".blast-aud"),
  door = document.querySelector(".door-aud"),
  haunt = document.querySelector(".haunt-aud"),
  music = document.querySelector(".hbd-aud");

//  readMsg() displays the paras in each scene successively. It takes an array of the para elements as input.

const msFor = (el) =>
  Math.max(5000, 3000 + el.textContent.trim().split(/\s+/).length * 600);

const readMsg = (text) => {
  let delay = 0;
  text.forEach((el, i) => {
    const ms = msFor(el);
    setTimeout(() => {
      el.style.animationDuration = `${ms}ms`;
      el.classList.add("read");
      if (i === text.length - 1) {
        button.style.display = "inline-block";
        CTAtext.style.display = "block";
      }
    }, delay);
    delay += ms;
  });
};

// transition() is animation for change from one scene to another. It takes the current scene div element as input.

const transition = (currentScene) => {
  currentScene.classList.add("fade-in");
  currentScene.style.opacity = "0";
  button.style.display = "none";
  CTAtext.style.display = "none";
};

//Animation Code

/*
    In the beginning, the black page appears signifying a dark room and after displaying the msg paras
    one by one, a button(bulb) appears and the user is asked to click the button to swith on the lights.
*/

export const animate = function () {
  CTAtext.innerHTML = "Click the Light Bulb.";

  readMsg(blackText);

  button.addEventListener("click", function () {
    if (button.classList.contains("switch")) {
      /* 
              When the switch is pressed, the black div will wipe out and the backgroung scene with no 
              elements will appear, signifying that the lights are turned on and the room is empty. Then 
              the msg will be displayed after which, the user will be asked to move out and the button with
              door icon will appear. 
          */

      light.play();
      transition(darkroom);
      CTAtext.innerHTML = "Click the Door";
      setTimeout(function () {
        button.classList.add("door-out");
        button.classList.remove("switch");
        darkroom.style.display = "none";
        readMsg(roomText);
      }, 4000);
    } else if (button.classList.contains("door-out")) {
      /* 
              when the door is pressed, scene changes to cemetry. Again, the msg will be displayed, after 
              which, the user will be asked to come inside and the button with door will appear again.
          */

      door.play();
      transition(room);
      setTimeout(function () {
        haunt.play();
        haunt.loop = true;
        button.classList.add("door-in");
        button.classList.remove("door-out");
        room.style.display = "none";
        readMsg(hallText);
      }, 4000);
    } else if (button.classList.contains("door-in")) {
      /* 
              when the door is pressed, scene changes to the gift room. Again, the msg will be displayed, after 
              which, the user will be asked to open the gift and the button with gift will appear.
          */

      door.play();
      haunt.pause();         // tambah
      haunt.currentTime = 0; // tambah
      transition(hallway);
      CTAtext.innerHTML = "Click the Gift";
      setTimeout(function () {
        button.classList.add("gift");
        button.classList.remove("door-in");
        hallway.style.display = "none";
        readMsg(giftText);
      }, 4000);
    } else if (button.classList.contains("gift")) {
      /* 
              when the gift is pressed, the gift scene vanishes and the white div fades slowly giving a sense 
              of explosion. After that, the message frame appears and moves up until the message completes. Then,
              the message frame fades away and the card appears.
          */

      haunt.pause();
      blast.play();
      giftroom.style.display = "none";
      transition(flash);
      music.loop = true;
      music.volume = 0.3; // pelan dulu selama menunggu tiup lilin
      music.play();

            // === TIUP LILIN ===
      const velas = document.querySelector(".velas"),
        cardPic = document.querySelector(".img-back"),
        hint = document.querySelector(".tiup-hint");

      let ready = false, // baru boleh deteksi tiupan setelah kartu muncul
        done = false,
        stream,
        audioCtx,
        rafId;

      const stopMic = () => {
        cancelAnimationFrame(rafId);
        if (stream) stream.getTracks().forEach((t) => t.stop());
        if (audioCtx) audioCtx.close();
      };

      const showWishes = () => {
        if (done) return;
        done = true;
        stopMic();
        hint.style.display = "none";
        velas.classList.add("padam"); // api lilin padam

        music.volume = 1; // setelah lilin padam, lagu jadi penuh

        // kartu memudar setelah api padam
        setTimeout(() => {
          frames[0].classList.remove("appear");
          frames[0].classList.add("fade-in");
          frames[0].style.opacity = "0";
        }, 1500);

        // ucapan muncul per paragraf, lalu menetap
        setTimeout(() => {
          frames[0].style.display = "none";
          frames[1].style.display = "flex";
          frames[1].classList.add("appear");
          frames[1].style.opacity = "1";
          msg.querySelectorAll("p").forEach((p, i) => {
            setTimeout(() => p.classList.add("muncul"), 800 + i * 2500);
          });
        }, 3700);
      };

      const listenBlow = async () => {
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: true,
              noiseSuppression: false,
              autoGainControl: false,
            },
          });
          audioCtx = new (window.AudioContext || window.webkitAudioContext)();
          if (audioCtx.state === "suspended") audioCtx.resume();
          const analyser = audioCtx.createAnalyser();
          analyser.fftSize = 512;
          audioCtx.createMediaStreamSource(stream).connect(analyser);
          const data = new Uint8Array(analyser.frequencyBinCount);
          let loud = 0;

          const check = () => {
            analyser.getByteTimeDomainData(data);
            let sum = 0;
            for (let i = 0; i < data.length; i++) {
              const v = (data[i] - 128) / 128;
              sum += v * v;
            }
            const volume = Math.sqrt(sum / data.length); // 0 sampai 1
            loud = volume > 0.12 ? loud + 1 : 0; // 0.12 = batas kekerasan tiupan
            if (ready && loud > 8) return showWishes();
            rafId = requestAnimationFrame(check);
          };
          check();
        } catch (e) {
          // mic ditolak / tidak ada: pakai ketuk kue saja
        }
      };

      // cadangan: ketuk kue untuk memadamkan lilin
      cardPic.addEventListener("click", () => {
        if (ready) showWishes();
      });

      frames[0].style.display = "flex";
      listenBlow();

      setTimeout(() => {
        frames[0].classList.add("appear");
        frames[0].style.opacity = "1";
        hint.style.display = "block";
        ready = true;
      }, 1500);

      setTimeout(() => {
        flash.style.display = "none";
      }, 2000);
    }
  });
};
