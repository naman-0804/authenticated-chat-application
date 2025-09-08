// App.jsx
import React, { useEffect, useState } from "react";
import {
  SignedIn,
  SignedOut,
  SignInButton,
  SignUpButton,
  UserButton,
} from "@clerk/clerk-react";

import { StreamChat } from "stream-chat";
import {
  Chat,
  Channel,
  ChannelHeader,
  MessageList,
  MessageInput,
  ChannelList,
} from "stream-chat-react";

const STREAM_API_KEY = import.meta.env.VITE_STREAM_API_KEY;

export default function App() {
  const [client, setClient] = useState(null);

  useEffect(() => {
    async function init() {
      const user = {
        id: "jlahey",
        name: "Jim Lahey",
        image: "https://i.imgur.com/fR9Jz14.png",
      };

      const chatClient = StreamChat.getInstance(STREAM_API_KEY);
      await chatClient.connectUser(user, chatClient.devToken(user.id));

      const channel = chatClient.channel("messaging", "travel", {
        name: "Awesome channel about traveling",
      });
      await channel.watch();

      setClient(chatClient);
    }

    init();

    return () => client?.disconnectUser();
  }, []);

  return (
    <div>
      <header style={{ padding: "10px", background: "#eee", display: "flex", justifyContent: "space-between" }}>
        <h1>🚀 My Chat App</h1>
        <SignedOut>
          <SignInButton />
          <SignUpButton />
        </SignedOut>
        <SignedIn>
          <UserButton />
        </SignedIn>
      </header>

      <main>
        <SignedOut>
          <h2 style={{ padding: "20px" }}>Please sign in to use chat</h2>
        </SignedOut>

        <SignedIn>
          {!client ? (
            <h2 style={{ padding: "20px" }}>🔄 Connecting to chat...</h2>
          ) : (
            <Chat client={client} theme="messaging light">
              <div style={{ display: "flex", height: "90vh" }}>
                <ChannelList />
                <Channel>
                  <ChannelHeader />
                  <MessageList />
                  <MessageInput />
                </Channel>
              </div>
            </Chat>
          )}
        </SignedIn>
      </main>
    </div>
  );
}
