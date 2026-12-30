"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Camera, CheckCheck, Mic, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

type DeviceState = "idle" | "ok" | "failed";
/** Why a microphone or camera could not be opened. */
export type DeviceProblem = "blocked" | "busy" | "missing";
export type Devices = {
  stream: MediaStream | null;
  mic: DeviceProblem | null;
  camera: DeviceProblem | null;
};
const HEARD_LEVEL = 0.08;
// The camera the learner picked in the check; the answers are recorded with the same one.
let chosenCamera: string | null = null;
const cameraConstraint = (): MediaTrackConstraints =>
  chosenCamera ? { deviceId: { exact: chosenCamera } } : { facingMode: "user" };

export type CameraChoice = { id: string; label: string };
/** The cameras the learner can pick from; their names are known only once access is allowed. */
export async function listCameras(): Promise<CameraChoice[]> {
  try {
    const all = await navigator.mediaDevices.enumerateDevices();
    return all
      .filter((d) => d.kind === "videoinput" && d.deviceId)
      .map((d, i) => ({ id: d.deviceId, label: d.label || `Camera ${i + 1}` }));
  } catch {
    return [];
  }
}

/** True while the stream still delivers this kind of track; a stopped or unplugged device does not count. */
export function isLive(stream: MediaStream | null, kind: "audio" | "video") {
  return Boolean(
    stream?.getTracks().some((track) => track.kind === kind && track.readyState === "live"),
  );
}

/** Opens the microphone and camera together; if one is missing or blocked, still opens the other one and says why. */
export async function openDevices(cameraId?: string): Promise<Devices> {
  if (typeof navigator === "undefined" || !navigator.mediaDevices)
    return { stream: null, mic: "missing", camera: "missing" };
  if (cameraId) chosenCamera = cameraId;
  const CAMERA = cameraConstraint();
  const both = await openStream({ audio: true, video: CAMERA });
  if (typeof both !== "string") return { stream: both, mic: null, camera: null };
  const [audio, video] = await Promise.all([
    openStream({ audio: true }),
    openStream({ video: CAMERA }),
  ]);
  const tracks = [
    ...(typeof audio === "string" ? [] : audio.getTracks()),
    ...(typeof video === "string" ? [] : video.getTracks()),
  ];
  return {
    stream: tracks.length ? new MediaStream(tracks) : null,
    mic: typeof audio === "string" ? audio : null,
    camera: typeof video === "string" ? video : null,
  };
}

async function openStream(
  constraints: MediaStreamConstraints,
): Promise<MediaStream | DeviceProblem> {
  try {
    return await navigator.mediaDevices.getUserMedia(constraints);
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    if (name === "NotAllowedError" || name === "SecurityError") return "blocked";
    if (name === "NotFoundError" || name === "OverconstrainedError") return "missing";
    return "busy";
  }
}

export function problemText(device: "microphone" | "camera", problem: DeviceProblem | null) {
  if (problem === "busy")
    return `Another app or browser tab is using your ${device}. Close it (a video call, for example), then try again.`;
  if (problem === "missing") return `No ${device} was found. Connect one, then try again.`;
  return `Blocked. Allow ${device} access for this site from the icon in your browser's address bar, then try again.`;
}

/** A blocked device inside an embedded preview often stays blocked whatever the learner allows, so they are offered the app in its own tab. */
export function OwnTabLink({ className }: { className?: string }) {
  const [href, setHref] = useState<string | null>(null);
  useEffect(() => {
    let embedded = true;
    try {
      embedded = window.self !== window.top;
    } catch {
      embedded = true;
    }
    if (embedded) setHref(window.location.href);
  }, []);
  if (!href) return null;
  return (
    <p className={cn("text-xs leading-5 text-muted-foreground", className)}>
      Already allowed it? This preview window may not be permitted to use your camera.{" "}
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className="font-semibold text-primary underline underline-offset-4"
      >
        Open the test in its own tab
      </a>
    </p>
  );
}

/** The learner's live camera, mirrored. Says so when the camera is on but sends no picture. */
export function CameraView({
  stream,
  label,
  className,
}: {
  stream: MediaStream;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [blank, setBlank] = useState(false);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const track = stream.getVideoTracks()[0];
    const play = () => void video.play().catch(() => undefined);
    video.srcObject = stream;
    play();
    video.addEventListener("loadedmetadata", play);
    track?.addEventListener("unmute", play);
    let waited = 0;
    const id = setInterval(() => {
      waited += 1;
      const showing = video.videoWidth > 0 && track?.readyState === "live" && !track.muted;
      if (!showing && video.paused) play();
      setBlank(!showing && waited >= 3);
    }, 1000);
    return () => {
      clearInterval(id);
      video.removeEventListener("loadedmetadata", play);
      track?.removeEventListener("unmute", play);
      video.srcObject = null;
      setBlank(false);
    };
  }, [stream]);
  return (
    <>
      <video
        ref={ref}
        autoPlay
        muted
        playsInline
        aria-label={label}
        className={cn("-scale-x-100 object-cover", className)}
      />
      {blank && (
        <p
          role="alert"
          className="absolute inset-x-0 bottom-0 bg-background/95 p-3 text-xs leading-5 text-foreground"
        >
          Your camera is on but no picture is arriving. Open the camera cover, close other apps or
          tabs that use the camera, or pick another camera in the check, then try again.
        </p>
      )}
    </>
  );
}

function StatusRow({
  icon: Icon,
  label,
  state,
  ok,
  failed,
}: {
  icon: typeof Mic;
  label: string;
  state: DeviceState;
  ok: string;
  failed: string;
}) {
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 rounded-[12px] border border-border bg-background px-4 py-3">
      <span
        className={cn(
          "grid size-8 place-items-center rounded-full",
          state === "ok"
            ? "bg-mint text-ink-mint"
            : state === "failed"
              ? "bg-rose text-ink-rose"
              : "bg-secondary text-primary",
        )}
      >
        {state === "ok" ? (
          <CheckCheck className="size-4" />
        ) : state === "failed" ? (
          <TriangleAlert className="size-4" />
        ) : (
          <Icon className="size-4" />
        )}
      </span>
      <span className="min-w-0">
        <strong className="block text-sm font-semibold">{label}</strong>
        <span className="mt-0.5 block text-xs leading-5 text-muted-foreground" role="status">
          {state === "ok" ? ok : state === "failed" ? failed : "Not tested yet."}
        </span>
      </span>
    </li>
  );
}

/** Before Speaking starts, the learner checks that the microphone picks up their voice and the camera shows them. The open camera and microphone are handed on to the test. */
export function DeviceCheck({ onReady }: { onReady: (stream: MediaStream | null) => void }) {
  const [testing, setTesting] = useState(false);
  const [devices, setDevices] = useState<Devices | null>(null);
  const [level, setLevel] = useState(0);
  const [heard, setHeard] = useState(false);
  const [cameras, setCameras] = useState<CameraChoice[]>([]);
  const handedOn = useRef<MediaStream | null>(null);
  const stream = devices?.stream ?? null;
  const mic: DeviceState = !devices ? "idle" : isLive(stream, "audio") ? "ok" : "failed";
  const camera: DeviceState = !devices ? "idle" : isLive(stream, "video") ? "ok" : "failed";

  useEffect(() => {
    if (!stream) return;
    let frame = 0;
    let audio: AudioContext | null = null;
    if (stream.getAudioTracks().length) {
      audio = new AudioContext();
      // The permission prompt can outlast the click, which leaves the meter asleep unless it is woken.
      void audio.resume().catch(() => undefined);
      const analyser = audio.createAnalyser();
      analyser.fftSize = 512;
      audio.createMediaStreamSource(stream).connect(analyser);
      const samples = new Uint8Array(analyser.fftSize);
      const tick = () => {
        analyser.getByteTimeDomainData(samples);
        let sum = 0;
        for (const s of samples) sum += ((s - 128) / 128) ** 2;
        const now = Math.min(1, Math.sqrt(sum / samples.length) * 4);
        setLevel(now);
        if (now >= HEARD_LEVEL) setHeard(true);
        frame = requestAnimationFrame(tick);
      };
      tick();
    }
    return () => {
      cancelAnimationFrame(frame);
      void audio?.close().catch(() => undefined);
      if (handedOn.current !== stream) for (const track of stream.getTracks()) track.stop();
    };
  }, [stream]);

  const test = async (cameraId?: string) => {
    setTesting(true);
    setHeard(false);
    setLevel(0);
    setDevices(await openDevices(cameraId));
    setCameras(await listCameras());
    setTesting(false);
  };
  const ready = () => {
    handedOn.current = stream;
    onReady(stream);
  };

  const tested = devices !== null;
  const allGood = mic === "ok" && heard && camera === "ok";
  const blocked = devices?.camera === "blocked" || devices?.mic === "blocked";
  return (
    <>
      <p className="text-[10px] font-semibold uppercase tracking-[1.65px] text-muted-foreground">
        Before you speak
      </p>
      <h1 className="mt-2 text-2xl!">Test your microphone and camera</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        The Speaking test is a face-to-face interview. Check that you can be heard and seen before
        the clock starts. Nothing is recorded during this check; recording starts only when you
        start an answer.
      </p>

      <div className="relative mt-5 grid aspect-video place-items-center overflow-hidden rounded-[14px] border border-border bg-secondary">
        {stream && camera === "ok" ? (
          <CameraView stream={stream} label="Your camera preview" className="size-full" />
        ) : (
          <p className="grid justify-items-center gap-2 p-4 text-center text-xs text-primary">
            <Camera className="size-7" />
            {camera === "failed"
              ? "We couldn't open your camera."
              : "Your camera preview appears here."}
          </p>
        )}
      </div>

      {cameras.length > 1 && (
        <div className="mt-3 grid gap-1.5">
          <span id="camera-choice" className="text-xs font-semibold">
            Camera
          </span>
          <Select
            value={stream?.getVideoTracks()[0]?.getSettings().deviceId ?? ""}
            onValueChange={(id) => void test(id)}
            disabled={testing}
          >
            <SelectTrigger aria-labelledby="camera-choice">
              <SelectValue placeholder="Choose a camera" />
            </SelectTrigger>
            <SelectContent>
              {cameras.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            No picture, or the wrong view? Pick another camera here.
          </p>
        </div>
      )}

      <div className="mt-3">
        <div
          role="meter"
          aria-label="Microphone level"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(level * 100)}
          className="h-2.5 overflow-hidden rounded-full bg-secondary"
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-75"
            style={{ width: `${Math.round(level * 100)}%` }}
          />
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground">
          {mic === "ok"
            ? heard
              ? "We can hear you clearly."
              : "Say a few words: the bar should move as you speak."
            : "The bar moves when your microphone picks up your voice."}
        </p>
      </div>

      <ul className="mt-4 grid gap-2">
        <StatusRow
          icon={Mic}
          label="Microphone"
          state={mic === "ok" && !heard ? "idle" : mic}
          ok="Working. We heard your voice."
          failed={problemText("microphone", devices?.mic ?? null)}
        />
        <StatusRow
          icon={Camera}
          label="Camera"
          state={camera}
          ok="Working. You can see yourself above."
          failed={problemText("camera", devices?.camera ?? null)}
        />
      </ul>
      {blocked && <OwnTabLink className="mt-3" />}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button
          variant={tested ? "outline" : "default"}
          disabled={testing}
          onClick={() => void test()}
        >
          {testing
            ? "Waiting for permission…"
            : tested
              ? "Test again"
              : "Test microphone and camera"}
        </Button>
        {allGood && (
          <Button onClick={ready}>
            Start Speaking <ArrowRight />
          </Button>
        )}
      </div>
      <button
        type="button"
        onClick={ready}
        className="mt-5 inline-block text-xs font-medium text-muted-foreground underline underline-offset-4"
      >
        {allGood ? "Skip" : "Continue without a working microphone or camera"}
      </button>
    </>
  );
}
