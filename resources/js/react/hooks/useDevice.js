// resources\js\react\hooks\useDevice.js
import { useState, useEffect } from "react";

const breakpoints = {
    mobile: 767,
    tablet: 1200,
};

export const useDevice = () => {
    const [width, setWidth] = useState(window.innerWidth);

    useEffect(() => {
        const handleResize = () => {
            setWidth(window.innerWidth);
        };

        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    const isMobile = width <= breakpoints.mobile;
    const isTablet = width > breakpoints.mobile && width <= breakpoints.tablet;
    const isDesktop = width > breakpoints.tablet;

    return {
        width,
        isMobile,
        isTablet,
        isDesktop,
    };
};
