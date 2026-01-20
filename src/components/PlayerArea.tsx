import type { Player } from '../types/game';
import { Card } from './Card';

interface PlayerAreaProps {
  player: Player;
  isCurrentPlayer: boolean;
  onCardClick?: (cardId: string) => void;
  isPlayableCard?: (cardId: string) => boolean;
}

export function PlayerArea({ player, isCurrentPlayer, onCardClick, isPlayableCard }: PlayerAreaProps) {
  const positionClasses = {
    top: 'flex-col',
    left: 'flex-row',
    right: 'flex-row',
    bottom: 'flex-col',
  };

  const nameClasses = {
    top: 'mb-2',
    left: 'mr-2',
    right: 'ml-2',
    bottom: 'mt-2',
  };

  return (
    <div className={`flex ${positionClasses[player.position]} items-center justify-center`}>
      <div className={`text-sm font-medium ${nameClasses[player.position]}`}>
        {player.name}
        {isCurrentPlayer && <span className="ml-2 text-yellow-500">● 出牌</span>}
        <span className="ml-2 text-gray-400">({player.hand.length}张)</span>
      </div>
      {player.position === 'bottom' && (
        <div className="flex flex-wrap gap-1 justify-center max-w-4xl">
          {player.hand.map(card => (
            <Card
              key={card.id}
              card={card}
              onClick={() => onCardClick?.(card.id)}
              disabled={!isCurrentPlayer}
              isPlayable={isPlayableCard?.(card.id) ?? false}
            />
          ))}
        </div>
      )}
    </div>
  );
}
