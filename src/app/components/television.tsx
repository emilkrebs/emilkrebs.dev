import Image from "next/image";
import type { ReactNode } from "react";

interface TelevisionProps {
    /** What is on. */
    children: ReactNode;
    /** Anything lying on the glass, or on the whole set. */
    over?: ReactNode;
    /** The set's rendered width, for srcset selection. */
    sizes: string;
    preload?: boolean;
    className?: string;
}

/** The scissored television. Its screen is a hole in the paper, so what is on lies behind the print. */
export function Television({ children, over, sizes, preload, className = "" }: TelevisionProps) {
    return (
        <div className={`television ${className}`}>
            <div className="television-screen">{children}</div>
            <Image
                src="/pictures/collage/television.webp"
                alt=""
                width={1260}
                height={892}
                sizes={sizes}
                preload={preload}
                className="television-set"
            />
            {over}
        </div>
    );
}
