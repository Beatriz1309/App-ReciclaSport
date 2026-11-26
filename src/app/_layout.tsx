import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen name="cadastro" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="detalhes/[id]"
          options={{
            presentation: 'card',
          }}
        />
        <Stack.Screen name="descartes-sqlite" />
      </Stack>
    </>
  );
}
