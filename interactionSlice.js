const initialState = {
  hcpName: '',
  interactionType: 'Meeting',
  date: new Date().toISOString().split('T')[0],
  time: '07:00 PM',
  attendees: [],
  topicsDiscussed: '',
  materialsShared: [],
  samplesDistributed: [],
  sentiment: 'Positive',
  outcomes: '',
  followUpActions: [],
  loading: false,
  error: null,
};

const interactionReducer = (state = initialState, action) => {
  switch (action.type) {
    case 'SET_HCP_NAME':
      return { ...state, hcpName: action.payload };
    case 'SET_INTERACTION_TYPE':
      return { ...state, interactionType: action.payload };
    case 'SET_DATE':
      return { ...state, date: action.payload };
    case 'SET_TIME':
      return { ...state, time: action.payload };
    case 'SET_ATTENDEES':
      return { ...state, attendees: action.payload };
    case 'SET_TOPICS':
      return { ...state, topicsDiscussed: action.payload };
    case 'SET_MATERIALS':
      return { ...state, materialsShared: action.payload };
    case 'SET_SAMPLES':
      return { ...state, samplesDistributed: action.payload };
    case 'SET_SENTIMENT':
      return { ...state, sentiment: action.payload };
    case 'SET_OUTCOMES':
      return { ...state, outcomes: action.payload };
    case 'SET_FOLLOW_UP':
      return { ...state, followUpActions: action.payload };
    case 'RESET_FORM':
      return initialState;
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    default:
      return state;
  }
};

export default interactionReducer;
