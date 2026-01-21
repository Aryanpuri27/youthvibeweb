const DraftModal = ({ lastEdit, onResume, onStartFresh }) => {
  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl border-4 border-light-brown/20 animate-fade-in">
        {/* Icon */}
        <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-light-brown to-mid-brown rounded-full flex items-center justify-center">
          <span className="text-4xl">📋</span>
        </div>

        {/* Title */}
        <h2 className="text-2xl font-bold text-dark-brown text-center uppercase tracking-tight mb-3">
          Resume Registration?
        </h2>

        {/* Description */}
        <p className="text-center font-paragraph text-dark-brown/70 mb-2">
          We found your previous registration draft.
        </p>

        {lastEdit && (
          <p className="text-center font-paragraph text-dark-brown/50 text-sm mb-6">
            Last saved: {formatDate(lastEdit)}
          </p>
        )}

        {/* Actions */}
        <div className="space-y-3">
          <button
            onClick={onResume}
            className="w-full py-4 px-6 bg-gradient-to-r from-light-brown to-mid-brown text-white font-bold uppercase tracking-wide rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all duration-300"
          >
            Continue Where I Left Off
          </button>

          <button
            onClick={onStartFresh}
            className="w-full py-4 px-6 bg-transparent border-2 border-dark-brown/20 text-dark-brown font-bold uppercase tracking-wide rounded-xl hover:bg-dark-brown/5 transition-all duration-300"
          >
            Start Fresh
          </button>
        </div>

        {/* Info */}
        <p className="text-center font-paragraph text-dark-brown/40 text-xs mt-4">
          Draft data expires after 7 days of inactivity
        </p>
      </div>
    </div>
  );
};

export default DraftModal;
