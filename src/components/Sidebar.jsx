import { Plus, MessageSquareText } from 'lucide-react';

export default function Sidebar({ chats = [], activeChatId, onSelectChat, onNewChat }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <div className="sidebar-brand-row">
          <button className="brand-text-button" type="button">Alit</button>
          <button
            className="new-chat-button"
            type="button"
            onClick={onNewChat}
            aria-label="Новый чат"
            title="Новый чат"
          >
            <Plus size={18} />
          </button>
        </div>

        <div className="chat-list">
          {chats.map((chat) => (
            <button
              key={chat.id}
              className={chat.id === activeChatId ? 'chat-item active' : 'chat-item'}
              type="button"
              onClick={() => onSelectChat(chat.id)}
              title={chat.title}
            >
              <MessageSquareText size={15} />
              <span>{chat.title}</span>
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
