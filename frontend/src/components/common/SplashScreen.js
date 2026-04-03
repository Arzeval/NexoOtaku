/**
 * @fileoverview Custom splash screen component that displays the app logo
 * with a fade-out animation before transitioning to the main app.
 * Uses the appropriate logo variant based on the current color scheme.
 * @module components/common/SplashScreen
 */
import React, { useEffect, useRef } from "react";
import { View, Image, StyleSheet, Animated, useColorScheme } from "react-native";

const logoDay = require("../../../assets/logo-day.png");
const logoNight = require("../../../assets/logo-night.png");

/**
 * Animated splash screen that scales up the logo with a spring effect, 
 * pauses, and then fades out the entire screen.
 * * @param {Object} props - The component props.
 * @param {function(): void} [props.onFinish] - Optional callback fired when the splash animation sequence completes.
 * @returns {React.ReactElement} The rendered animated splash screen.
 */
const SplashScreen = ({ onFinish }) => {
    /** @type {Animated.Value} Controls the overall opacity for the fade-out effect. */
    const fadeAnim = useRef(new Animated.Value(1)).current;

    /** @type {Animated.Value} Controls the scale of the logo for the initial spring-in effect. */
    const scaleAnim = useRef(new Animated.Value(0.8)).current;

    /** @type {'light' | 'dark' | null} The system's current color scheme. */
    const colorScheme = useColorScheme();
    const isDark = colorScheme === "dark";

    useEffect(() => {

        Animated.spring(scaleAnim, {
            toValue: 1,
            friction: 4,
            tension: 40,
            useNativeDriver: true,
        }).start();


        const timer = setTimeout(() => {
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 400,
                useNativeDriver: true,
            }).start(() => {

                if (onFinish) onFinish();
            });
        }, 1500);


        return () => clearTimeout(timer);
    }, []);

    return (
        <Animated.View
            style={[
                styles.container,
                {
                    opacity: fadeAnim,
                    backgroundColor: isDark ? "#121212" : "#F5F7FA",
                },
            ]}
        >
            <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
                <Image
                    source={isDark ? logoNight : logoDay}
                    style={styles.logo}
                    resizeMode="contain"
                />
            </Animated.View>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: "center",
        alignItems: "center",
        zIndex: 999,
    },
    logo: {
        width: 280,
        height: 120,
    },
});

export default SplashScreen;