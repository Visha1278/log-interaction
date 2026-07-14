const initialState = {
  messages: [],
  loading: false,
  error: null,
  useChat: false,
};

const chatReducer = (state = initialState, action) => {
  switch (action.type) {
    case 'ADD_MESSAGE':
      return {
        ...state,
        messages: [...state.messages, action.payload],
      };
    case 'CLEAR_MESSAGES':
      return { ...state, messages: [] };
    case 'SET_CHAT_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_CHAT_ERROR':
      return { ...state, error: action.payload };
    case 'TOGGLE_CHAT_MODE':
      return { ...state, useChat: !state.useChat };
    default:
      return state;
  }
};

export default chatReducer;
