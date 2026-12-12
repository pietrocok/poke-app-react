import React, { useEffect, useState } from "react";

import type { AppConfig } from "@/types";

import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useToast } from "@/context/ToastContext";
import { useAuth } from "@/context/AuthContext";
import { clearLegacyFavorites } from "@/scripts/utils";
import type { UserInfo } from "firebase/auth";

export interface MenuMigrationProps {
    children: React.ReactNode,
    config: AppConfig
}

export function MenuMigration({ children, config }: MenuMigrationProps) {
    const [ready, setReady] = useState(false);
    const [version, setVersion] = useLocalStorage<string>('menu_version', '0');
    const { showInfo } = useToast();
    const { user } = useAuth();

    useEffect(() => {
        // Check stored menu version
        if (config.menu_version === version) {
            // Nothing to do

            // Update user menu version
            setVersion(config.menu_version);

            setReady(true);
            return;
        }



        // Check if there is old saved data for this user
        if (!hasLegacyData(user)) {

            // Update user menu version
            setVersion(config.menu_version);

            setReady(true);
            return;
        }

        // Clear old saved data
        clearLegacyData(user);

        // Update user menu version
        setVersion(config.menu_version);

        // Show welcome message
        showInfo(
            "Nuovo menù!\n\nIl menù è stato aggiornato. Alcuni elementi salvati in precedenza potrebbero non essere più disponibili e sono stati rimossi automaticamente.\n\nBuon appetito",
            { duration: 12 }
        );

        setReady(true);
    }, []);

    if (!ready) return null;

    return children;
}

function hasLegacyData(user: UserInfo | null) {
    if (localStorage.getItem('menu-selection')) return true;
    if (localStorage.getItem('poke-favorites')) return true;
    if (localStorage.getItem('poke-ingredient')) return true;
    if (localStorage.getItem('poke-cart')) return true;
    if (localStorage.getItem(`poke-cart-${user?.uid}`)) return true;
}

function clearLegacyData(user: UserInfo | null) {
    // Shared cart should be automatically unlinked once deleted on the server

    // clear poke configurator
    localStorage.removeItem('poke-ingredients');
    console.log('Removed selected ingredients');

    // clear menu selector
    localStorage.removeItem('menu-selection');
    console.log('Removed selected dishes');

    // clear local cart
    if (user?.uid) {
        localStorage.removeItem(`poke-cart-${user?.uid}`);
    } else {
        localStorage.removeItem(`poke-cart`);
    }
    console.log('Removed local cart');


    clearLegacyFavorites();
}