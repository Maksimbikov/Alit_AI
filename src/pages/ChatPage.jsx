import { useEffect, useMemo, useState } from 'react';
import Sidebar from '../components/Sidebar.jsx';
import MessageList from '../components/MessageList.jsx';
import ChatInput from '../components/ChatInput.jsx';
import MaintenanceScreen from '../components/MaintenanceScreen.jsx';
import { getStatus, sendChatMessage } from '../lib/api.js';

const initialChatId = 'chat-1';
const initialChats = [
  { id: initialChatId, title: 'Новый чат' },
];
const initialMessagesByChat = {
  'chat-1': [
    {
      id: 'welcome',
      role: 'assistant',
      assistantLabel: 'Alit Fast',
      content: 'Привет. Я Alit. Напиши сообщение, и я отвечу.',
    },
  ],
};

export default function ChatPage() {
  const [messagesByChat, setMessagesByChat] = useState(initialMessagesByChat);
  const [chats, setChats] = useState(initialChats);
  const [activeChatId, setActiveChatId] = useState(initialChatId);
  const [input, setInput] = useState('');
  const [model, setModel] = useState('fast');
  const [loading, setLoading] = useState(false);
  const [maintenanceState, setMaintenanceState] = useState(null);
  const [error, setError] = useState('');

  const messages = messagesByChat[activeChatId] || [];
  const modeLabel = model === 'think' ? 'Alit Think' : 'Alit Fast';

  useEffect(() => {
    checkServer();
  }, []);


  async function checkServer() {
    try {
      const data = await getStatus();
      if (data?.maintenance?.enabled || data?.aiOnline === false) {
        setMaintenanceState({
          message: data?.maintenance?.message,
          endTime: data?.maintenance?.endTime,
          extended: Boolean(data?.maintenance?.enabled && data?.maintenance?.endTime && new Date(data.maintenance.endTime).getTime() < Date.now()),
        });
      } else {
        setMaintenanceState(null);
      }
    } catch {
      setMaintenanceState({
        message: 'Извините, но, к сожалению, сейчас ведётся технический перерыв.',
        endTime: null,
        extended: false,
      });
    }
  }

  function createNewChat() {
    const newChatId = crypto.randomUUID();
    const newChat = { id: newChatId, title: 'Новый чат' };

    setChats((current) => [newChat, ...current]);
    setMessagesByChat((current) => ({
      ...current,
      [newChatId]: [
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          assistantLabel: 'Alit Fast',
          content: 'Новый чат создан. Напиши сообщение, и я отвечу.',
        },
      ],
    }));
    setActiveChatId(newChatId);
    setInput('');
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;

    const userMessage = { id: crypto.randomUUID(), role: 'user', content: trimmed };

    setMessagesByChat((current) => ({
      ...current,
      [activeChatId]: [...(current[activeChatId] || []), userMessage],
    }));

    setChats((current) => current.map((chat) => (
      chat.id === activeChatId
        ? { ...chat, title: trimmed.slice(0, 28) || 'Новый чат' }
        : chat
    )));

    setInput('');
    setLoading(true);
    setError('');

    try {
      const data = await sendChatMessage({ message: trimmed, model });
      setMessagesByChat((current) => ({
        ...current,
        [activeChatId]: [
          ...(current[activeChatId] || []),
          {
            id: crypto.randomUUID(),
            role: 'assistant',
            assistantLabel: modeLabel,
            content: data.answer || 'Ответ пустой.',
          },
        ],
      }));
    } catch (submitError) {
      const text = submitError.message || 'Ошибка отправки';
      setError(text);
      if (text.toLowerCase().includes('offline') || text.toLowerCase().includes('maintenance')) {
        await checkServer();
      }
    } finally {
      setLoading(false);
    }
  }

  const maintenanceScreen = useMemo(() => {
    if (!maintenanceState) return null;
    return (
      <MaintenanceScreen
        title="Alit временно недоступен"
        message={maintenanceState.message}
        endTime={maintenanceState.endTime}
        extended={maintenanceState.extended}
        onRetry={checkServer}
      />
    );
  }, [maintenanceState]);

  if (maintenanceScreen) {
    return maintenanceScreen;
  }

  return (
    <div className="chat-layout">
      <Sidebar
        chats={chats}
        activeChatId={activeChatId}
        onSelectChat={setActiveChatId}
        onNewChat={createNewChat}
      />

      <main className="chat-main">
        <header className="chat-header compact">
          <div>
            <h1>{modeLabel}</h1>
            <p>Локальный AI-чат Alit</p>
          </div>

          <div className="segment-control">
            <button
              className={model === 'fast' ? 'segment active' : 'segment'}
              onClick={() => setModel('fast')}
              type="button"
            >
              Fast
            </button>
            <button
              className={model === 'think' ? 'segment active' : 'segment'}
              onClick={() => setModel('think')}
              type="button"
            >
              Think
            </button>
          </div>
        </header>

        <MessageList
          messages={messages}
          loading={loading}
          loadingLabel={modeLabel}
        />
        {error ? <div className="error-box">{error}</div> : null}
        <ChatInput value={input} onChange={setInput} onSubmit={handleSubmit} disabled={loading} />
      </main>
    </div>
  );
}
