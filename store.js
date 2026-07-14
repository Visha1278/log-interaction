import { createStore, combineReducers } from 'redux';
import interactionReducer from './slices/interactionSlice';
import chatReducer from './slices/chatSlice';

const rootReducer = combineReducers({
  interaction: interactionReducer,
  chat: chatReducer,
});

const store = createStore(
  rootReducer,
  window.__REDUX_DEVTOOLS_EXTENSION__ && window.__REDUX_DEVTOOLS_EXTENSION__()
);

export default store;
