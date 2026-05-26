"use client";

import {
    useEffect,
    useState,
    useRef,
    Dispatch,
    SetStateAction,
    RefObject,
} from "react";

// INTERSECTION OBSERVER HOOK

export const useIntersectionObserver = (
    threshold: number = 0.1
): [
        RefObject<HTMLDivElement | null>,
        boolean
    ] => {

    const [isVisible, setIsVisible] =
        useState<boolean>(false);

    const ref =
        useRef<HTMLDivElement | null>(
            null
        );

    useEffect(() => {

        const observer =
            new IntersectionObserver(

                ([entry]) => {

                    setIsVisible(
                        entry.isIntersecting
                    );
                },

                {
                    threshold,
                }
            );

        if (ref.current) {

            observer.observe(
                ref.current
            );
        }

        return () =>
            observer.disconnect();

    }, [threshold]);

    return [ref, isVisible];
};

// ANIMATED COUNTER HOOK

export const useAnimatedCounter = (
    target: number,
    duration: number = 2000
): [
        number,
        Dispatch<SetStateAction<boolean>>
    ] => {

    const [count, setCount] =
        useState<number>(0);

    const [isActive, setIsActive] =
        useState<boolean>(false);

    useEffect(() => {

        if (!isActive) return;

        const step =
            target / (duration / 16);

        const timer =
            setInterval(() => {

                setCount((prev) => {

                    const next =
                        prev + step;

                    if (next >= target) {

                        clearInterval(timer);

                        return target;
                    }

                    return next;
                });

            }, 16);

        return () =>
            clearInterval(timer);

    }, [
        target,
        duration,
        isActive,
    ]);

    return [
        Math.floor(count),
        setIsActive,
    ];
};