export default function MessageList({ messages, loading, loadingLabel = 'Alit Fast' }) {
  return (
    <div className="messages-wrap">
      {messages.map((message) => (
        <div
          key={message.id}
          className={message.role === 'assistant' ? 'message assistant' : 'message user'}
        >
          <div className="message-role">{message.role === 'assistant' ? (message.assistantLabel || 'Alit') : 'Вы'}</div>
          <div className="message-content">{message.content}</div>
        </div>
      ))}

      {loading && (
        <div className="message assistant">
          <div className="message-role">{loadingLabel}</div>
          <div className="message-content">
            <div className="typing-row">
              <span className="dot" />
              <span className="dot" />
              <span className="dot" />
            </div>
            <div className="status-chip">Думает...</div>
          </div>
        </div>
      )}
    </div>
  );
}
