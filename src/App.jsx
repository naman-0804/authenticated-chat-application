import React, { useEffect, useState } from "react";
import "./appli.css";
import 'stream-chat-react/dist/css/v2/index.css'; 

import {
  useUser,
  SignedIn,
  SignedOut,
  SignInButton,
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
  Window, 
} from "stream-chat-react";

const STREAM_API_KEY = import.meta.env.VITE_STREAM_API_KEY;
const STREAM_USER_ID_ALICE = import.meta.env.VITE_STREAM_USER_ID_ALICE;
const STREAM_USER_TOKEN_ALICE = import.meta.env.VITE_STREAM_USER_TOKEN_ALICE;
const STREAM_USER_ID_BOB = import.meta.env.VITE_STREAM_USER_ID_BOB;
const STREAM_USER_TOKEN_BOB = import.meta.env.VITE_STREAM_USER_TOKEN_BOB;


export default function App() {
  const { user, isLoaded } = useUser();
  const [chatClient, setChatClient] = useState(null);

  useEffect(() => {
    if (!isLoaded || !user) return;

    const client = StreamChat.getInstance(STREAM_API_KEY);

    const isAlice = user.primaryEmailAddress?.emailAddress === "alice@example.com";
    const streamUserId = isAlice ? STREAM_USER_ID_ALICE : STREAM_USER_ID_BOB;
    const streamToken = isAlice ? STREAM_USER_TOKEN_ALICE : STREAM_USER_TOKEN_BOB;

    if (client.userID !== streamUserId) {
        client.connectUser(
            { id: streamUserId, name: user.fullName || streamUserId, image: user.imageUrl },
            streamToken
        ).then(() => {
            setChatClient(client);
        });
    }


    return () => {
        client.disconnectUser().then(() => {
            setChatClient(null);
        });
    };
  }, [isLoaded, user]);
  
  const generalChannel = chatClient?.channel("messaging", "general", {
    name: "General Chat",
    members: [STREAM_USER_ID_ALICE, STREAM_USER_ID_BOB],
  });


  useEffect(() => {
    if (generalChannel) generalChannel.watch();
  }, [generalChannel])


  if (!isLoaded) {
    return <div className="loading-screen">🔄 Loading authentication...</div>;
  }

  return (
    <>
      <SignedOut>
        <div className="signed-out-container">
          <h2>🚀 Welcome to My Chat App</h2>
          <p>Please sign in to start chatting</p>
          <SignInButton mode="modal">
            <button className="sign-in-button">Sign In / Sign Up</button>
          </SignInButton>
        </div>
      </SignedOut>

      <SignedIn>
        <AppHeader />
        {!chatClient || !generalChannel ? (
            <div className="loading-screen">🔄 Connecting to chat...</div>
        ) : (
          <Chat client={chatClient} theme="messaging light">
            <ChannelList sort={{ last_message_at: -1 }} />
            <Channel channel={generalChannel}>
              <Window>
                <ChannelHeader />
                <MessageList />
                <MessageInput />
              </Window>
            </Channel>
          </Chat>
        )}
      </SignedIn>
    </>
  );
}

const AppHeader = () => (
  <header className="app-header">
    <h1>🚀 My Chat App</h1>
    <UserButton afterSignOutUrl="/" />
  </header>
);