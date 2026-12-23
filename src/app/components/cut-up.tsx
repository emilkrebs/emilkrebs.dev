"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Television } from "./television";
import type { City } from "../lib/city";
import type { TelevisionCopy } from "../lib/i18n";

type Channel = keyof TelevisionCopy["channels"];

/** What the dial turns through after the portrait. */
const picturesOf = (city: City): { id: Channel; src: string; width: number; height: number }[] => [
    { id: "city", src: `/pictures/collage/${city}.webp`, width: 1170, height: 915 },
    { id: "vailnote", src: "/pictures/vailnote.webp", width: 1600, height: 1000 },
];

/** How far the sheets may shift against each other, in pixels from edge to edge. */
const REACH = { x: 22, y: 14 };
/** Twelve held frames a second: paper is moved, it does not glide. */
const FRAME_MS = 84;

interface CutUpProps {
    name: string;
    city: City;
    portraitAlt: string;
    thinking: string;
    television: TelevisionCopy;
    /** The claim and the links under the name. */
    children: ReactNode;
}

/**
 * The first screen, DESIGN.md > The cut-up: the city in three sheets, the
 * television standing on the name, and a hand on its dial. The laying-down is
 * CSS (city/landing.css) and the markup is the finished picture without this
 * script, which only turns the dial and shifts the sheets to the pointer.
 */
export function CutUp({ name, city, portraitAlt, thinking, television, children }: CutUpProps) {
    const rootRef = useRef<HTMLElement>(null);
    const handRef = useRef<HTMLImageElement>(null);
    const [channel, setChannel] = useState<Channel>("portrait");
    // The other channels are fetched once a visitor goes near the dial.
    const [warm, setWarm] = useState(false);
    const pictures = picturesOf(city);
    const channels: Channel[] = ["portrait", ...pictures.map(({ id }) => id)];

    useEffect(() => {
        const root = rootRef.current;
        if (!root || !window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
        const target = { x: 0, y: 0 };
        const current = { x: 0, y: 0 };
        let timer = 0;
        const step = () => {
            current.x += (target.x - current.x) * 0.5;
            current.y += (target.y - current.y) * 0.5;
            if (Math.abs(target.x - current.x) < 0.3 && Math.abs(target.y - current.y) < 0.3) {
                Object.assign(current, target);
                window.clearInterval(timer);
                timer = 0;
            }
            root.style.setProperty("--px", current.x.toFixed(1));
            root.style.setProperty("--py", current.y.toFixed(1));
        };
        const aim = (x: number, y: number) => {
            target.x = x;
            target.y = y;
            timer ||= window.setInterval(step, FRAME_MS);
        };
        const onMove = (event: PointerEvent) =>
            aim((event.clientX / window.innerWidth - 0.5) * REACH.x, (event.clientY / window.innerHeight - 0.5) * REACH.y);
        const onLeave = () => aim(0, 0);
        root.addEventListener("pointermove", onMove, { passive: true });
        root.addEventListener("pointerleave", onLeave);
        return () => {
            window.clearInterval(timer);
            root.removeEventListener("pointermove", onMove);
            root.removeEventListener("pointerleave", onLeave);
        };
    }, []);

    const turnDial = () => {
        setWarm(true);
        setChannel(channels[(channels.indexOf(channel) + 1) % channels.length]);
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        handRef.current?.animate(
            ["-3deg", "2.5deg", "1deg", "0deg"].map((rotate) => ({ rotate, easing: "step-end" })),
            { duration: 360 },
        );
    };

    const portrait = {
        src: "/pictures/portrait.webp",
        width: 1078,
        height: 1366,
        sizes: "(min-width: 64rem) 22vw, (min-width: 48rem) 34vw, 52vw",
        preload: true,
        className: `portrait ${channel === "portrait" ? "" : "invisible"}`,
    };

    return (
        <section ref={rootRef} id="top" className="cutup">
            <div className="cutup-scene" aria-hidden="true">
                <div className="cutup-city paper-box">
                    <div className="paper city-back" />
                    <div className="paper city-road" />
                    <div className="paper city-towers" />
                </div>
            </div>
            <div className="cutup-name">
                <h1 lang="en">{name}</h1>
                <Television
                    sizes="(min-width: 48rem) 44vw, 98vw"
                    preload
                    over={
                        <>
                            {/* The same cut-out again, in front of the set: the part of him that leans out of it. */}
                            <div className="television-over">
                                <Image {...portrait} alt="" />
                            </div>
                            {channel === "portrait" && (
                                <div className="television-over">
                                    <div className="reticle">
                                        <p className="reticle-chip">{thinking}</p>
                                    </div>
                                </div>
                            )}
                            <button
                                type="button"
                                className="television-dial"
                                aria-label={`${television.dial[0]}${television.channels[channel]}${television.dial[1]}`}
                                onClick={turnDial}
                                onPointerEnter={() => setWarm(true)}
                                onFocus={() => setWarm(true)}
                            />
                        </>
                    }
                >
                    <Image {...portrait} alt={portraitAlt} />
                    {warm && pictures.map(({ id, ...image }) => (
                        <Image
                            key={id}
                            {...image}
                            alt=""
                            sizes="(min-width: 48rem) 40vw, 90vw"
                            loading="eager"
                            className={channel === id ? "" : "invisible"}
                        />
                    ))}
                </Television>
                <div className="cutup-hand" aria-hidden="true">
                    <Image
                        ref={handRef}
                        src="/pictures/collage/hand.webp"
                        alt=""
                        width={1360}
                        height={1186}
                        sizes="(min-width: 48rem) 74vw, 140vw"
                        preload
                    />
                </div>
            </div>
            <div className="cutup-foot">{children}</div>
        </section>
    );
}
