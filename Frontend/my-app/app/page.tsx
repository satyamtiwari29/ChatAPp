import Image from "next/image";
import LogIn from "./(auth)/login/page";
import Register from "./(auth)/register/page";
import ChatPage from "./(dashboard)/chat/page";

export default function Home() {
  return (
    <LogIn/>
    // <Register />
    // <ChatPage />
  );
}
