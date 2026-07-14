import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import './StructuredForm.css';

const StructuredForm = () => {
  const dispatch = useDispatch();
  const interaction = useSelector((state) => state.interaction);
  const [localAttendees, setLocalAttendees] = React.useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    switch (name) {
      case 'hcpName':
        dispatch({ type: 'SET_HCP_NAME', payload: value });
        break;
      case 'interactionType':
        dispatch({ type: 'SET_INTERACTION_TYPE', payload: value });
        break;
      case 'date':
        dispatch({ type: 'SET_DATE', payload: value });
        break;
      case 'time':
        dispatch({ type: 'SET_TIME', payload: value });
        break;
      case 'attendees':
        setLocalAttendees(value);
        break;
      case 'topicsDiscussed':
        dispatch({ type: 'SET_TOPICS', payload: value });
        break;
      case 'outcomes':
        dispatch({ type: 'SET_OUTCOMES', payload: value });
        break;
      default:
        break;
    }
  };

  const handleSentimentChange = (sentiment) => {
    dispatch({ type: 'SET_SENTIMENT', payload: sentiment });
  };

  const handleAddAttendees = () => {
    if (localAttendees.trim()) {
      const newAttendees = [...interaction.attendees, localAttendees];
      dispatch({ type: 'SET_ATTENDEES', payload: newAttendees });
      setLocalAttendees('');
    }
  };

  const handleAddMaterial = () => {
    const material = prompt('Enter material name:');
    if (material) {
      const newMaterials = [...interaction.materialsShared, material];
      dispatch({ type: 'SET_MATERIALS', payload: newMaterials });
    }
  };

  const handleAddSample = () => {
    const sample = prompt('Enter sample name:');
    if (sample) {
      const newSamples = [...interaction.samplesDistributed, sample];
      dispatch({ type: 'SET_SAMPLES', payload: newSamples });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch({ type: 'SET_LOADING', payload: true });

    try {
      const response = await axios.post('http://localhost:8000/api/interactions', {
        ...interaction,
        attendees: localAttendees ? [...interaction.attendees, localAttendees] : interaction.attendees,
      });

      if (response.status === 201) {
        alert('Interaction logged successfully!');
        dispatch({ type: 'RESET_FORM' });
        setLocalAttendees('');
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
      alert('Error logging interaction: ' + error.message);
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  return (
    <form className="structured-form" onSubmit={handleSubmit}>
      <div className="form-section">
        <h2>Interaction Details</h2>
        
        <div className="form-group">
          <label>HCP Name</label>
          <input
            type="text"
            name="hcpName"
            value={interaction.hcpName}
            onChange={handleChange}
            placeholder="Search or select HCP..."
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Interaction Type</label>
            <select
              name="interactionType"
              value={interaction.interactionType}
              onChange={handleChange}
            >
              <option>Meeting</option>
              <option>Call</option>
              <option>Email</option>
              <option>Conference</option>
              <option>Workshop</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Date</label>
            <input
              type="date"
              name="date"
              value={interaction.date}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Time</label>
            <input
              type="time"
              name="time"
              value={interaction.time}
              onChange={handleChange}
              required
            />
          </div>
        </div>
      </div>

      <div className="form-section">
        <h2>Attendees</h2>
        <div className="form-group">
          <input
            type="text"
            name="attendees"
            value={localAttendees}
            onChange={handleChange}
            placeholder="Enter names or search..."
          />
          <button type="button" onClick={handleAddAttendees} className="add-btn">
            + Add Attendee
          </button>
        </div>
        {interaction.attendees.length > 0 && (
          <div className="tag-list">
            {interaction.attendees.map((attendee, idx) => (
              <span key={idx} className="tag">{attendee}</span>
            ))}
          </div>
        )}
      </div>

      <div className="form-section">
        <h2>Topics Discussed</h2>
        <div className="form-group">
          <textarea
            name="topicsDiscussed"
            value={interaction.topicsDiscussed}
            onChange={handleChange}
            placeholder="Enter key discussion points..."
            rows="4"
          />
        </div>
      </div>

      <div className="form-section">
        <h2>Materials Shared / Samples Distributed</h2>
        
        <div className="subsection">
          <h3>Materials Shared</h3>
          <button type="button" onClick={handleAddMaterial} className="add-btn">
            + Add Material
          </button>
          {interaction.materialsShared.length > 0 ? (
            <div className="item-list">
              {interaction.materialsShared.map((material, idx) => (
                <div key={idx} className="item">{material}</div>
              ))}
            </div>
          ) : (
            <p className="empty">No materials added.</p>
          )}
        </div>

        <div className="subsection">
          <h3>Samples Distributed</h3>
          <button type="button" onClick={handleAddSample} className="add-btn">
            + Add Sample
          </button>
          {interaction.samplesDistributed.length > 0 ? (
            <div className="item-list">
              {interaction.samplesDistributed.map((sample, idx) => (
                <div key={idx} className="item">{sample}</div>
              ))}
            </div>
          ) : (
            <p className="empty">No samples added.</p>
          )}
        </div>
      </div>

      <div className="form-section">
        <h2>Observed/Inferred HCP Sentiment</h2>
        <div className="sentiment-options">
          <label className="sentiment-label">
            <input
              type="radio"
              name="sentiment"
              value="Positive"
              checked={interaction.sentiment === 'Positive'}
              onChange={() => handleSentimentChange('Positive')}
            />
            <span className="emoji">😊</span>
            <span>Positive</span>
          </label>
          <label className="sentiment-label">
            <input
              type="radio"
              name="sentiment"
              value="Neutral"
              checked={interaction.sentiment === 'Neutral'}
              onChange={() => handleSentimentChange('Neutral')}
            />
            <span className="emoji">😐</span>
            <span>Neutral</span>
          </label>
          <label className="sentiment-label">
            <input
              type="radio"
              name="sentiment"
              value="Negative"
              checked={interaction.sentiment === 'Negative'}
              onChange={() => handleSentimentChange('Negative')}
            />
            <span className="emoji">😞</span>
            <span>Negative</span>
          </label>
        </div>
      </div>

      <div className="form-section">
        <h2>Outcomes</h2>
        <div className="form-group">
          <textarea
            name="outcomes"
            value={interaction.outcomes}
            onChange={handleChange}
            placeholder="Key outcomes or agreements..."
            rows="3"
          />
        </div>
      </div>

      <div className="form-section">
        <h2>Follow-up Actions</h2>
        <p className="empty">No follow-up actions added yet.</p>
      </div>

      <div className="form-actions">
        <button type="reset" className="btn-secondary">Clear</button>
        <button type="submit" className="btn-primary" disabled={interaction.loading}>
          {interaction.loading ? 'Logging...' : 'Log Interaction'}
        </button>
      </div>
    </form>
  );
};

export default StructuredForm;
