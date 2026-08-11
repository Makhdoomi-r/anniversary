import { useEffect, useRef, useState } from "react";
import "./App.css";

type Scene =
  | "envelope"
  | "letter"
  | "memory"
  | "patronus";

const backgroundMusic = new Audio(
  "/music/background.mp3",
);

backgroundMusic.loop = true;
backgroundMusic.volume = 0.025;

const envelopeSound = new Audio(
  "/sounds/envelope.mp3",
);

const pageSound = new Audio(
  "/sounds/page.mp3",
);

const revealSound = new Audio(
  "/sounds/reveal.mp3",
);

const chimeSound = new Audio(
  "/sounds/chime.mp3",
);

envelopeSound.volume = 0.12;
pageSound.volume = 0.055;
revealSound.volume = 0.025;
chimeSound.volume = 0.045;

function playOnce(audio: HTMLAudioElement) {
  audio.pause();
  audio.currentTime = 0;

  void audio.play().catch(() => {
    // Mobile browsers can reject audio until
    // the user has interacted with the page.
  });
}

function startBackgroundMusic() {
  if (!backgroundMusic.paused) {
    return;
  }

  backgroundMusic.volume = 0.025;

  void backgroundMusic.play().catch(() => {
    // Playback is attempted after the user's tap.
  });
}

const stars = Array.from(
  { length: 52 },
  (_, index) => ({
    id: index,
    left: `${(index * 43 + 11) % 100}%`,
    top: `${(index * 67 + 8) % 100}%`,
    size: index % 6 === 0 ? 2 : 1,
    delay: `${(index % 9) * 0.7}s`,
    duration: `${8 + (index % 7)}s`,
  }),
);

function PatronusLight() {
  const canvasRef =
    useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const context = canvas.getContext("2d");

    if (!context) {
      return;
    }

    let animationFrame = 0;

    type Particle = {
      angle: number;
      radius: number;
      speed: number;
      size: number;
      opacity: number;
      phase: number;
    };

    const particles: Particle[] = Array.from(
      { length: 145 },
      (_, index) => ({
        angle:
          (index / 145) * Math.PI * 2,
        radius:
          30 + ((index * 29) % 205),
        speed:
          0.00022 +
          (index % 8) * 0.000065,
        size:
          0.45 + (index % 4) * 0.28,
        opacity:
          0.045 + (index % 7) * 0.018,
        phase: index * 4.73,
      }),
    );

    const resize = () => {
      const rect =
        canvas.getBoundingClientRect();

      const ratio = Math.min(
        window.devicePixelRatio || 1,
        2,
      );

      canvas.width = rect.width * ratio;
      canvas.height = rect.height * ratio;

      context.setTransform(
        ratio,
        0,
        0,
        ratio,
        0,
        0,
      );
    };

    const draw = (time: number) => {
      const elapsed = time * 0.001;

      const rect =
        canvas.getBoundingClientRect();

      const width = rect.width;
      const height = rect.height;

      context.clearRect(
        0,
        0,
        width,
        height,
      );

      const centerX = width / 2;
      const centerY = height / 2;

      const glowRadius =
        Math.min(width, height) * 0.38;

      const glow =
        context.createRadialGradient(
          centerX,
          centerY,
          0,
          centerX,
          centerY,
          glowRadius,
        );

      const pulse =
        0.92 +
        Math.sin(elapsed * 0.75) *
          0.07;

      glow.addColorStop(
        0,
        "rgba(245, 252, 255, 0.22)",
      );

      glow.addColorStop(
        0.18,
        "rgba(211, 240, 255, 0.11)",
      );

      glow.addColorStop(
        0.48,
        "rgba(159, 211, 243, 0.045)",
      );

      glow.addColorStop(
        1,
        "rgba(100, 170, 220, 0)",
      );

      context.save();

      context.globalAlpha = pulse;
      context.fillStyle = glow;

      context.fillRect(
        centerX - glowRadius,
        centerY - glowRadius,
        glowRadius * 2,
        glowRadius * 2,
      );

      context.restore();

      particles.forEach((particle) => {
        particle.angle += particle.speed;

        const breathing =
          Math.sin(
            elapsed * 0.62 +
              particle.phase,
          ) * 4;

        const radius =
          particle.radius + breathing;

        const vertical =
          0.55 +
          Math.sin(
            elapsed * 0.3 +
              particle.phase,
          ) *
            0.035;

        const x =
          centerX +
          Math.cos(particle.angle) *
            radius;

        const y =
          centerY +
          Math.sin(particle.angle) *
            radius *
            vertical;

        const distanceFromCore =
          Math.abs(
            particle.radius - 85,
          );

        const fade =
          1 -
          Math.min(
            distanceFromCore / 220,
            0.78,
          );

        context.beginPath();

        context.arc(
          x,
          y,
          particle.size,
          0,
          Math.PI * 2,
        );

        context.fillStyle =
          `rgba(225, 246, 255, ${
            particle.opacity * fade
          })`;

        context.fill();
      });

      for (
        let index = 0;
        index < 3;
        index += 1
      ) {
        const rotation =
          elapsed *
            (0.08 + index * 0.025) +
          index * 2;

        context.save();

        context.translate(
          centerX,
          centerY,
        );

        context.rotate(rotation);

        context.beginPath();

        context.ellipse(
          0,
          0,
          110 + index * 34,
          35 + index * 12,
          0,
          0,
          Math.PI * 2,
        );

        context.strokeStyle =
          `rgba(215, 241, 255, ${
            0.045 - index * 0.009
          })`;

        context.lineWidth = 1;

        context.stroke();

        context.restore();
      }

      animationFrame =
        requestAnimationFrame(draw);
    };

    resize();

    animationFrame =
      requestAnimationFrame(draw);

    window.addEventListener(
      "resize",
      resize,
    );

    return () => {
      cancelAnimationFrame(
        animationFrame,
      );

      window.removeEventListener(
        "resize",
        resize,
      );
    };
  }, []);

  return (
    <div
      className="patronus-light"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} />

      <div className="light-core" />

      <div className="light-wisp light-wisp-one" />

      <div className="light-wisp light-wisp-two" />

      <div className="light-wisp light-wisp-three" />
    </div>
  );
}

function App() {
  const [scene, setScene] =
    useState<Scene>("envelope");

  const [opening, setOpening] =
    useState(false);

  const openEnvelope = () => {
    if (opening) {
      return;
    }

    setOpening(true);

    playOnce(envelopeSound);

    startBackgroundMusic();

    window.setTimeout(() => {
      setScene("letter");
    }, 1050);
  };

  const continueToMemory = () => {
    playOnce(pageSound);

    window.setTimeout(() => {
      setScene("memory");
    }, 220);
  };

  const continueToPatronus = () => {
    playOnce(revealSound);

    window.setTimeout(() => {
      setScene("patronus");
    }, 260);
  };

  const playChime = () => {
    playOnce(chimeSound);
  };

  return (
    <main
      className={`experience-root scene-${scene} ${
        opening ? "is-opening" : ""
      }`}
    >
      <div
        className="stars"
        aria-hidden="true"
      >
        {stars.map((star) => (
          <span
            className="star"
            key={star.id}
            style={{
              left: star.left,
              top: star.top,
              width: `${star.size}px`,
              height: `${star.size}px`,
              animationDelay:
                star.delay,
              animationDuration:
                star.duration,
            }}
          />
        ))}
      </div>

      <div className="background-glow" />

      <div className="screen-vignette" />

      <section className="content">
        {scene === "envelope" && (
          <div className="scene envelope-scene">
            <div className="initials">
              S <span>✦</span> R
            </div>

            <p className="eyebrow">
              A little something from Rabeet
            </p>

            <button
              className="envelope"
              onClick={openEnvelope}
              aria-label="Open the letter for Seerat"
            >
              <div className="envelope-body">
                <div className="envelope-paper">
                  <span>
                    For Seerat
                  </span>
                </div>
              </div>

              <div className="envelope-flap" />

              <div className="wax-seal">
                ✦
              </div>
            </button>

            <h1 className="envelope-title">
              For You
            </h1>

            <button
              className="small-hint"
              onClick={playChime}
            >
              Open when you&apos;re ready
            </button>
          </div>
        )}

        {scene === "letter" && (
          <article className="scene letter-scene">
            <p className="eyebrow">
              Dear Seerat
            </p>

            <h1>
              One more year.
            </h1>

            <div className="body-copy">
              <p>
                And somehow, I still find
                myself wondering how I got
                lucky enough to call you
                mine.
              </p>

              <p>
                You&apos;re the
                <em> best thing</em> that has
                happened to me, Seerat.
              </p>

              <p>
                Not because every day has
                been perfect, but because
                even the ordinary days
                became something I wanted
                to remember when they were
                with you.
              </p>

              <p className="closing-thought">
                Another year with you.
                <br />
                <span>
                  And I&apos;d choose it all
                  again.
                </span>
              </p>
            </div>

            <button
              className="continue"
              onClick={continueToMemory}
            >
              <span>
                There&apos;s something else
              </span>

              <b>✦</b>
            </button>
          </article>
        )}

        {scene === "memory" && (
          <article className="scene memory-scene">
            <p className="eyebrow">
              A little bit of magic
            </p>

            <h1>
              They say a Patronus
              <br className="desktop-break" />
              is born from happiness.
            </h1>

            <div className="body-copy">
              <p>
                From the happiest memory
                you can find.
              </p>

              <p>
                I think I finally understand
                why.
              </p>

              <p>
                Because when I think of
                happiness, somehow my mind
                always finds its way back to
                you.
              </p>

              <p className="emphasis">
                Your laugh.
                <br />
                Your smile.
                <br />
                The little moments you
                probably don&apos;t even
                realise I keep.
              </p>

              <p className="strong-line">
                You are my happiest memory.
              </p>
            </div>

            <button
              className="magic-button"
              onClick={continueToPatronus}
            >
              Expecto Patronum
              <span>✦</span>
            </button>
          </article>
        )}

        {scene === "patronus" && (
          <article className="scene patronus-scene">
            <PatronusLight />

            <div className="final-copy">
              <p className="eyebrow">
                For the one who makes
                <br />
                the darkness feel a little
                less dark
              </p>

              <h1>
                This is my Patronus.
              </h1>

              <div className="final-body">
                <p>
                  Not because it is the
                  strongest magic.
                </p>

                <p>
                  But because it carries
                  the memory of the person
                  who makes me happiest.
                </p>

                <p className="you">
                  You.
                </p>
              </div>

              <div className="promise">
                <p>
                  And if I ever need a light
                  in the dark,
                </p>

                <p>
                  I know exactly where to
                  find mine.
                </p>

                <p className="in-you">
                  In you.
                </p>

                <p>
                  So wherever life takes us,
                  <br />
                  whatever comes our way—
                </p>

                <p className="promise-line">
                  I&apos;ll be there.
                </p>

                <p className="promise-line">
                  I&apos;ll protect you.
                </p>

                <h2>
                  Always.
                </h2>

                <p className="signature">
                  — Rabeet
                </p>
              </div>
            </div>
          </article>
        )}
      </section>
    </main>
  );
}

export default App;