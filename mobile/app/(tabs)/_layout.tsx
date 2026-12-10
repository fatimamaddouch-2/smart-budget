import { Tabs } from 'expo-router';
import React from 'react';

export default function TabsLayout() {
    return (
        <Tabs
            screenOptions={{
                tabBarActiveTintColor: '#1E3A8A',
                tabBarInactiveTintColor: '#6B7280',
                headerStyle: { backgroundColor: '#1E3A8A' },
                headerTintColor: '#FFFFFF',
                headerTitleStyle: { fontWeight: '700' },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Accueil',
                    tabBarLabel: 'Accueil',
                }}
            />
            <Tabs.Screen
                name="transactions"
                options={{
                    title: 'Transactions',
                    tabBarLabel: 'Historique',
                }}
            />
            <Tabs.Screen
                name="stats"
                options={{
                    title: 'Statistiques & Budget',
                    tabBarLabel: 'Stats',
                }}
            />
        </Tabs>
    );
}