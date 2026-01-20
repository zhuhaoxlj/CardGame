import type { PlayedCard } from '../types/game';
import { SUIT_SYMBOLS } from '../types/game';
import { Card } from './Card';

interface TrickAreaProps {
  playedCards: PlayedCard[];
}

export function TrickArea({ playedCards }: TrickAreaProps) {
  const positionClasses = {
    top: 'top-4 left-1/2 -translate-x-1/2',
    bottom: 'bottom-4 left-1/2 -translate-x-1/2',
    left: 'left-4 top-1/2 -translate-y-1/2',
    right: 'right-4 top-1/2 -translate-y-1/2',
  };

  return (
    <div className="relative w-64 h-64 bg-green-800 rounded-full border-8 border-green-900 shadow-inner">
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-green-700 text-6xl font-bold opacity-20">♠</span>
      </div>
      {playedCards.map(({ card, playerPosition }) => (
        <div key={card.id} className={`absolute ${positionClasses[playerPosition]} transition-all duration-300`}>
          <Card card={card} showFace={true} disabled={true} />
        </div>
      ))}
    </div>
  );
}
