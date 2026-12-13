import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  PrintDocument,
  Image,
  Text,
  Feed,
  PrintPreview,
  renderDocument,
  PrinterProvider,
  usePrinter,
  type RenderedDocument,
  Line,
  Br,
  QRCode,
} from "react-phomemo-printer";
import { createWebBluetoothPrinter } from "react-phomemo-printer/bluetooth";
import { profiles, PrinterError } from "react-phomemo-printer/core";
import {
  makeSantaArtwork,
  makeSleighArtwork,
  makeWorkshopArtwork,
  frameLabel,
} from "./artwork";
import "./style.css";
import SantaHelperPage from "./NotFound";
// No chooser or browser Bluetooth access occurs during construction.
const printer = createWebBluetoothPrinter({ profile: profiles.m02 });

type Behaviour = "nice" | "naughty" | "chance" | "super-nice" | "elf-approved";
interface LabelSettings {
  template: "delivery" | "north-pole" | "north-pole-sleigh" | "workshop";
  recipient: string;
  sender: string;
  behaviour: Behaviour;
  inspector: string;
  message: string;
}
function CuriousFooter() {
  return (
    <>
      <Feed pixels={8} />
      <QRCode
        value={new URL("/help", window.location.origin).href} 
        moduleSize={6}
        errorCorrection="Q"
        quietZone={6}
        align="center"
      />
      <Text fontSize={16} align="center">For the curious</Text>
      <Feed pixels={8} />
    </>
  );
}
function ChristmasLabel({
  settings,
  artwork,
}: {
  settings: LabelSettings;
  artwork: ImageBitmap;
}) {
  if (settings.template === "workshop") {
    return (
      <PrintDocument width={384} padding={0}>
        <Image
          src={artwork}
          width={384}
          height={artwork.height}
          mode="threshold"
        />
        <CuriousFooter />
      </PrintDocument>
    );
  }
  if (settings.template === "north-pole-sleigh") {
    return (
      <PrintDocument
        width={profiles.m02.raster.widthDots}
        padding={32}
        fontSize={22}
      >
        <Text
          bold
          fontFamily="serif"
          fontSize={46}
          lineHeight={47}
          align="center"
        >
          {"NORTH\nPOLE"}
        </Text>
        <Text fontFamily="serif" fontSize={18} align="center">
          ❄ · ❄ · ❄
        </Text>
        <Line marginTop={3} marginBottom={4} />
        <Text fontFamily="serif" fontSize={32} align="center">
          Just For You
        </Text>
        <Line marginTop={4} marginBottom={12} />
        <Text fontFamily="serif" fontSize={21}>
          To:
        </Text>
        <Text bold fontSize={27}>
          {settings.recipient.trim() || "________________"}
        </Text>
        <Text
          fontFamily="serif"
          fontSize={22}
        >{`From: ${settings.sender.trim() || "________________"}`}</Text>
        {settings.message.trim() && (
          <Text fontFamily="serif" fontSize={18}>
            {settings.message.trim()}
          </Text>
        )}
        <Image
          src={artwork}
          width={320}
          height={210}
          align="center"
          mode="threshold"
        />
        <CuriousFooter />
        <Feed pixels={10} />
      </PrintDocument>
    );
  }
  const mark = (value: Behaviour) =>
    settings.behaviour === value ? "[X]" : "[ ]";
  return (
    <PrintDocument
      width={profiles.m02.raster.widthDots}
      padding={32}
      fontSize={22}
    >
      <Image
        src={artwork}
        width={96}
        height={72}
        align="center"
        mode="threshold"
      />
      <Text bold fontSize={32} lineHeight={34} align="center">
        {settings.template === "delivery"
          ? "OFFICIAL SANTA\nDELIVERY"
          : "NORTH POLE"}
      </Text>
      <Text fontFamily="serif" fontSize={23} align="center">
        {settings.template === "delivery"
          ? "Special delivery · Just for you"
          : "Just for you"}
      </Text>
      <Line marginTop={10} marginBottom={10} />
      <Text bold fontSize={18}>
        TO
      </Text>
      <Text bold fontSize={28}>
        {settings.recipient.trim() || "________________"}
      </Text>
      <Text
        fontSize={20}
      >{`From: ${settings.sender.trim() || "________________"}`}</Text>
      <Line marginTop={12} marginBottom={10} />
      <Text bold fontSize={19} align="center">
        RECIPIENT HAS BEEN
      </Text>
      <Text
        fontSize={21}
      >{`${mark("nice")} Nice     ${mark("naughty")} Naughty`}</Text>
      <Text fontSize={20}>{`${mark("chance")} Given one more chance`}</Text>
      <Line marginTop={10} marginBottom={10} />
      <Text fontFamily="serif" fontSize={19} align="center">
        {`Inspected by: ${settings.inspector.trim() || "Santa’s workshop"}`}
      </Text>
      <Br />
      <Text bold fontSize={25} lineHeight={28} align="center">
        DO NOT OPEN UNTIL
      </Text>
      <Text bold fontSize={30} align="center">
        25 DECEMBER
      </Text>
      {settings.message.trim() && (
        <Text fontFamily="serif" fontSize={20} align="center">
          {settings.message.trim()}
        </Text>
      )}
      <Line marginTop={12} marginBottom={8} />
      <CuriousFooter />
      <Text bold fontSize={18} align="center">
        ★ NORTH POLE POST OFFICE ★
      </Text>
      <Feed pixels={14} />
    </PrintDocument>
  );
}
async function renderLabel(
  settings: LabelSettings,
  signal: AbortSignal,
): Promise<RenderedDocument> {
  const sleigh = settings.template === "north-pole-sleigh";
  const workshop = settings.template === "workshop";
  const artwork = await (workshop
    ? makeWorkshopArtwork(settings)
    : sleigh
      ? makeSleighArtwork()
      : makeSantaArtwork());
  let base: RenderedDocument | undefined;
  try {
    base = await renderDocument(
      <ChristmasLabel settings={settings} artwork={artwork} />,
      { signal },
    );
    if (signal.aborted)
      throw new DOMException("Rendering cancelled", "AbortError");
    if (workshop) {
      const result = base;
      base = undefined; // Transfer document ownership to the caller.
      return result;
    }
    return frameLabel(base, sleigh ? "scalloped" : "candy");
  } finally {
    base?.dispose();
    artwork.close();
  }
}
function App() {
  const state = usePrinter();
  const bluetooth = (
    navigator as Navigator & {
      bluetooth?: { requestDevice?: unknown };
    }
  ).bluetooth;
  const bluetoothError = !window.isSecureContext
    ? "Web Bluetooth requires a secure connection. Open this app over HTTPS or on localhost to connect a printer."
    : typeof bluetooth?.requestDevice !== "function"
      ? "Web Bluetooth is not supported in this browser. Open this app in a browser with Web Bluetooth support to connect and print. You can still edit and preview labels here."
      : "";
  const [settings, setSettings] = useState<LabelSettings>({
    template: "delivery",
    recipient: "Sophie",
    sender: "Santa Claus",
    behaviour: "nice",
    inspector: "Elf 1295",
    message: "Delivered with love & Christmas magic",
  });
  const [rendered, setRendered] = useState<RenderedDocument | null>(null),
    [rendering, setRendering] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  useEffect(() => {
    const abort = new AbortController();
    setRendering(true);
    setError("");
    renderLabel(settings, abort.signal)
      .then((doc) => {
        if (abort.signal.aborted) {
          doc.dispose();
          return;
        }
        setRendered(doc);
        setNotice(doc.warnings.map((w) => w.message).join("; "));
      })
      .catch((e) => {
        if (!abort.signal.aborted) {
          setError(e.message);
          setRendered(null);
        }
      })
      .finally(() => {
        if (!abort.signal.aborted) setRendering(false);
      });
    return () => abort.abort();
  }, [settings]);
  useEffect(() => () => rendered?.dispose(), [rendered]);
  const busy =
    state.operation !== "idle" ||
    !["connected", "disconnected"].includes(state.connection);
  const action = (fn: () => Promise<unknown>) => {
    setError("");
    void fn().catch((e) => {
      if (e instanceof PrinterError && e.code === "SELECTION_CANCELLED")
        setNotice("No printer selected");
      else setError(e.message);
    });
  };
  const display = (field: keyof typeof state.status) => {
    const s = state.status[field];
    if (s.value === null) return "Unknown";
    return `${typeof s.value === "object" ? s.value.receivedOrder : s.value}${s.freshness === "stale" ? " (stale)" : ""}`;
  };
  return (
    <main>
      <header>
        <p className="eyebrow">Independent Phomemo printing example</p>
        <h1>North Pole label workshop</h1>
        <p><a href="/help">Preview the curious recipient’s QR surprise.</a></p>
        <p>
          Personalise a Christmas gift tag, preview the exact black-and-white
          artwork, then print on your M02.
        </p>
      </header>
      <section className="connection">
        <h2>Printer</h2>
        {bluetoothError && (
          <p role="alert" className="error">
            {bluetoothError}
          </p>
        )}
        <p role="status">
          {state.profile.displayName} · {state.connection} · {state.operation}
          {state.deviceName ? ` · ${state.deviceName}` : ""}
        </p>
        <div className="buttons">
          <button
            disabled={!!bluetoothError || busy || state.connection === "connected"}
            onClick={() => action(state.connect)}
          >
            Connect
          </button>
          <button
            disabled={!!bluetoothError || busy}
            onClick={() => action(state.chooseAnotherPrinter)}
          >
            Choose another printer
          </button>
          <button
            disabled={state.connection !== "connected"}
            onClick={() => action(state.disconnect)}
          >
            Disconnect
          </button>
          <button
            disabled={!!bluetoothError || busy || state.connection !== "connected"}
            onClick={() => action(state.refreshStatus)}
          >
            Refresh status
          </button>
        </div>
        <dl>
          {(
            ["battery", "paper", "cover", "temperature", "firmware"] as const
          ).map((field) => (
            <div key={field}>
              <dt>{field}</dt>
              <dd>
                {display(field)}
                {field === "firmware" && state.status.firmware.raw
                  ? ` · ${state.status.firmware.raw.map((b) => b.toString(16).padStart(2, "0")).join(" ")}`
                  : ""}
              </dd>
            </div>
          ))}
        </dl>
        {state.job && (
          <p>
            Job {state.job.state} · {state.job.transferredBytes}/
            {state.job.totalBytes} bytes transferred
          </p>
        )}
      </section>
      <div className="workspace">
        <section>
          <p className="eyebrow">Made at Santa’s workshop</p>
          <h2>Make it personal</h2>
          <p>
            Inspired by vintage North Pole delivery tags. Printed in black and
            white on continuous thermal paper.
          </p>
          <fieldset disabled={busy}>
            <label>
              Label style
              <select
                value={settings.template}
                onChange={(e) => {
                  const template = e.target.value as LabelSettings["template"];
                  const behaviour =
                    template === "workshop"
                      ? settings.behaviour === "chance"
                        ? "elf-approved"
                        : settings.behaviour
                      : settings.behaviour === "super-nice" ||
                          settings.behaviour === "elf-approved"
                        ? "nice"
                        : settings.behaviour;
                  setSettings({ ...settings, template, behaviour });
                }}
              >
                <option value="delivery">Official Santa Delivery</option>
                <option value="workshop">
                  Santa’s Workshop · Gift delivery
                </option>
                <option value="north-pole">North Pole · Just for you</option>
                <option value="north-pole-sleigh">
                  North Pole · Santa & sleigh
                </option>
              </select>
            </label>
            <label>
              To
              <input
                value={settings.recipient}
                maxLength={100}
                placeholder="Recipient’s name"
                onChange={(e) =>
                  setSettings({ ...settings, recipient: e.target.value })
                }
              />
            </label>
            <label>
              From
              <input
                value={settings.sender}
                maxLength={100}
                placeholder="Santa Claus"
                onChange={(e) =>
                  setSettings({ ...settings, sender: e.target.value })
                }
              />
            </label>
            <label>
              Recipient has been
              <select
                disabled={settings.template === "north-pole-sleigh"}
                value={settings.behaviour}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    behaviour: e.target.value as Behaviour,
                  })
                }
              >
                <option value="nice">Nice</option>
                <option value="naughty">Naughty</option>
                {settings.template === "workshop" ? (
                  <>
                    <option value="super-nice">Super nice</option>
                    <option value="elf-approved">Elf approved</option>
                  </>
                ) : (
                  <option value="chance">Given one more chance</option>
                )}
              </select>
            </label>
            <label>
              Inspected by
              <input
                disabled={settings.template === "north-pole-sleigh"}
                value={settings.inspector}
                maxLength={80}
                onChange={(e) =>
                  setSettings({ ...settings, inspector: e.target.value })
                }
              />
            </label>
            <label>
              Gift message
              <textarea
                value={settings.message}
                maxLength={240}
                rows={3}
                onChange={(e) =>
                  setSettings({ ...settings, message: e.target.value })
                }
              />
            </label>
          </fieldset>
          {settings.template === "workshop" && (
            <p className="hint">
              The dispatch bars are decorative and do not encode a scannable
              tracking number.
            </p>
          )}
          <p className="hint">
            Leave To or From blank for a line you can fill in by hand. Longer
            names wrap automatically.
          </p>
        </section>
        <section>
          <h2>Your gift label</h2>
          <p>
            48 mm printable width · variable length. The border is decorative;
            trim the tag by hand.
          </p>
          {rendering && <p>Rendering…</p>}
          {notice && <p role="status">{notice}</p>}
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <button
            className="primary"
            disabled={
              !!bluetoothError || busy || rendering || !rendered || state.connection !== "connected"
            }
            onClick={() => rendered && action(() => state.print(rendered))}
          >
            Print Christmas label
          </button>
          <div className="paper">
            {rendered && (
              <PrintPreview
                document={rendered}
                label="Christmas gift label print preview"
              />
            )}
          </div>
        </section>
      </div>
      <details>
        <summary>Printer notifications</summary>
        <pre>
          {state.diagnostics
            .slice()
            .reverse()
            .map(
              (d) =>
                `${new Date(d.at).toLocaleTimeString()} | ${d.raw?.map((b) => b.toString(16).padStart(2, "0")).join(" ") ?? d.code} | ${d.message}`,
            )
            .join("\n")}
        </pre>
      </details>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <PrinterProvider printer={printer}>
      {window.location.pathname.replace(/\/$/, "") === "/help" ? <SantaHelperPage /> : <App />}
    </PrinterProvider>
  </React.StrictMode>,
);
