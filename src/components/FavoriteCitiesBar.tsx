import React from "react";
import { Bookmark, Star, Trash2, MapPin } from "lucide-react";
import { CityResult } from "../types/weather";

interface FavoriteCitiesBarProps {
  favorites: CityResult[];
  activeCityId: number;
  onSelectCity: (city: CityResult) => void;
  onRemoveFavorite: (cityId: number) => void;
  onAddFavorite: () => void;
  isCurrentFavorite: boolean;
}

export const FavoriteCitiesBar: React.FC<FavoriteCitiesBarProps> = ({
  favorites,
  activeCityId,
  onSelectCity,
  onRemoveFavorite,
  onAddFavorite,
  isCurrentFavorite,
}) => {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3.5 rounded-sm bg-[#0A0D14] border border-white/10 text-xs font-mono">
      <div className="flex items-center space-x-2 text-[#E0E2E6] overflow-x-auto w-full sm:w-auto no-scrollbar">
        <Bookmark className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        <span className="font-bold uppercase tracking-widest text-[10px] text-[#6A7180] shrink-0">
          Saved Index:
        </span>

        {/* Favorite chips */}
        <div className="flex items-center space-x-1.5 overflow-x-auto max-w-xl no-scrollbar py-0.5">
          {favorites.length === 0 ? (
            <span className="text-[#6A7180] text-[10px] uppercase">
              No saved locations.
            </span>
          ) : (
            favorites.map((city) => {
              const isActive = city.id === activeCityId;
              return (
                <div
                  key={city.id}
                  className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-xs border transition-all text-[10px] uppercase tracking-wider shrink-0 ${
                    isActive
                      ? "bg-white text-black font-bold border-white"
                      : "bg-white/5 hover:bg-white/10 border-white/10 text-[#E0E2E6]"
                  }`}
                >
                  <button
                    onClick={() => onSelectCity(city)}
                    className="flex items-center space-x-1 focus:outline-none"
                  >
                    <MapPin className="w-3 h-3" />
                    <span>{city.name}</span>
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveFavorite(city.id);
                    }}
                    className="p-0.5 hover:text-red-400 text-[#6A7180] transition-colors"
                    title="Remove bookmark"
                  >
                    <Trash2 className="w-2.5 h-2.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Bookmark Action Button */}
      <button
        onClick={onAddFavorite}
        className={`flex items-center space-x-1.5 px-3 py-1 rounded-xs text-[10px] uppercase font-bold tracking-widest transition-all shrink-0 ${
          isCurrentFavorite
            ? "bg-white/20 text-white border border-white/30"
            : "bg-white/5 hover:bg-white/15 border border-white/10 text-[#E0E2E6]"
        }`}
      >
        <Star
          className={`w-3 h-3 ${
            isCurrentFavorite ? "fill-white text-white" : "text-[#6A7180]"
          }`}
        />
        <span>{isCurrentFavorite ? "Saved" : "Save Index"}</span>
      </button>
    </div>
  );
};
