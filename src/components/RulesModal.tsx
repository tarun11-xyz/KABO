import React from 'react';
import { X, Eye, Sparkles, Repeat2, Trophy, Layers, Megaphone, Zap } from 'lucide-react';

interface RulesModalProps {
  open: boolean;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card rules-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-row">
            <Trophy size={22} className="text-amber-500" />
            <h2>How to Play KABO</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close rules">
            <X size={20} />
          </button>
        </div>

        <div className="rules-body">
          <div className="rule-section">
            <div className="rule-icon bg-sky">
              <Layers size={18} />
            </div>
            <div>
              <h3>Goal & Setup (2–5 Players)</h3>
              <p>
                Finish with the <strong>lowest total card score</strong>. Everyone gets{' '}
                <strong>6 face-down cards</strong> and secretly peeks at their{' '}
                <strong>bottom 3 cards</strong> once before starting.
              </p>
            </div>
          </div>

          <div className="rule-section">
            <div className="rule-icon bg-emerald">
              <Megaphone size={18} />
            </div>
            <div>
              <h3>Your Turn</h3>
              <p>Choose one action:</p>
              <ul>
                <li><strong>Draw Pile:</strong> Swap with a card, discard it, throw matching hand card(s) with it, or discard to trigger its power.</li>
                <li><strong>Call KABO!</strong> Everyone else gets 1 final turn. If you don't have (or tie for) the lowest score, you lose!</li>
              </ul>
            </div>
          </div>

          <div className="rule-section">
            <div className="rule-icon bg-amber">
              <Zap size={18} />
            </div>
            <div>
              <h3>Match Throw (Anytime!)</h3>
              <p>
                Whenever a card is thrown on the discard pile — OR matches the card you just drew from
                the Draw Pile — throw <strong>1 or 2 matching cards</strong> together to shrink your hand!
                Wrong throw? You keep them and receive a <strong>PENALTY card</strong> at the top of your hand!
              </p>
            </div>
          </div>

          <div className="rules-values-grid">
            <div className="value-pill">
              <span className="vp-rank">A</span>
              <span className="vp-pts">1 pt</span>
            </div>
            <div className="value-pill">
              <span className="vp-rank">2–10</span>
              <span className="vp-pts">Face</span>
            </div>
            <div className="value-pill">
              <span className="vp-rank">J</span>
              <span className="vp-pts" style={{ color: '#16a34a' }}>-1 pt</span>
            </div>
            <div className="value-pill">
              <span className="vp-rank">Q</span>
              <span className="vp-pts">12 pts</span>
            </div>
            <div className="value-pill">
              <span className="vp-rank">K</span>
              <span className="vp-pts">13 pts</span>
            </div>
          </div>

          <div className="powers-showcase">
            <div className="power-card-info power-peek">
              <Eye size={18} />
              <div>
                <strong>7 or 8 — PEEK</strong>
                <span>Look at 1 of your own cards</span>
              </div>
            </div>
            <div className="power-card-info power-spy">
              <Sparkles size={18} />
              <div>
                <strong>9 or 10 — SPY</strong>
                <span>Peek at 1 opponent's card</span>
              </div>
            </div>
            <div className="power-card-info power-swap">
              <Repeat2 size={18} />
              <div>
                <strong>K — TOP SWAP (Upper Row)</strong>
                <span>Swap 1 of your UPPER cards with a rival UPPER card</span>
              </div>
            </div>
            <div className="power-card-info" style={{ background: '#ec4899' }}>
              <Repeat2 size={18} />
              <div>
                <strong>Q — LOW SWAP (Lower Row)</strong>
                <span>Swap 1 of your LOWER cards with a rival LOWER card</span>
              </div>
            </div>
          </div>
        </div>

        <button type="button" className="btn-primary w-full" onClick={onClose}>
          Got It, Let's Play!
        </button>
      </div>
    </div>
  );
};
