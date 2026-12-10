import { Stack } from 'expo-router';
import React from 'react';

export default function RootLayout() {
    return (
        <Stack>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen
                name="form"
                options={{ title: 'Transaction', presentation: 'modal' }}
            />
            <Stack.Screen
                name="transaction/[id]"
                options={{ title: 'Détail de la transaction' }}
            />
        </Stack>
    );
}