import React from 'react';
import { CatIcon, DogIcon, PlanetIcon, PencilIcon, RocketIcon, StarIcon as AvatarStarIcon } from '../components/icons/avatars';

export interface AvatarInfo {
    id: string;
    // FIX: Store the component type (React.FC) instead of a React.ReactElement instance.
    // This provides better type safety and allows passing props like `className`.
    component: React.FC<{ className?: string }>;
}

export const ALL_AVATARS: AvatarInfo[] = [
    // FIX: Store component types directly, not instances.
    { id: 'cat', component: CatIcon },
    { id: 'dog', component: DogIcon },
    { id: 'rocket', component: RocketIcon },
    { id: 'planet', component: PlanetIcon },
    { id: 'star', component: AvatarStarIcon },
    { id: 'pencil', component: PencilIcon },
];