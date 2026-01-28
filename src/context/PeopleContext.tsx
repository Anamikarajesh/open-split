'use client';

import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { Person, PeopleState, PERSON_COLORS } from '@/types';
import { generateId } from '@/lib';

// Action types
type PeopleAction =
    | { type: 'ADD_PERSON'; payload: string }
    | { type: 'REMOVE_PERSON'; payload: string }
    | { type: 'UPDATE_PERSON'; payload: { id: string; updates: Partial<Person> } }
    | { type: 'SET_ACTIVE_PERSON'; payload: string | null }
    | { type: 'RESET' };

// Initial state
const initialState: PeopleState = {
    people: [],
    activePerson: null,
};

// Get next available color
function getNextColor(people: Person[]): string {
    const usedColors = people.map((p) => p.color);
    const availableColor = PERSON_COLORS.find((c) => !usedColors.includes(c));
    return availableColor || PERSON_COLORS[people.length % PERSON_COLORS.length];
}

// Reducer
function peopleReducer(state: PeopleState, action: PeopleAction): PeopleState {
    switch (action.type) {
        case 'ADD_PERSON': {
            const newPerson: Person = {
                id: generateId(),
                name: action.payload,
                color: getNextColor(state.people),
            };
            const newPeople = [...state.people, newPerson];
            return {
                ...state,
                people: newPeople,
                // Auto-select first person if none selected
                activePerson: state.activePerson ?? newPerson.id,
            };
        }

        case 'REMOVE_PERSON': {
            const filteredPeople = state.people.filter((p) => p.id !== action.payload);
            return {
                ...state,
                people: filteredPeople,
                // Clear active if removed
                activePerson:
                    state.activePerson === action.payload
                        ? filteredPeople[0]?.id ?? null
                        : state.activePerson,
            };
        }

        case 'UPDATE_PERSON':
            return {
                ...state,
                people: state.people.map((person) =>
                    person.id === action.payload.id
                        ? { ...person, ...action.payload.updates }
                        : person
                ),
            };

        case 'SET_ACTIVE_PERSON':
            return { ...state, activePerson: action.payload };

        case 'RESET':
            return initialState;

        default:
            return state;
    }
}

// Context
interface PeopleContextType {
    state: PeopleState;
    dispatch: React.Dispatch<PeopleAction>;
    // Helper functions
    getPersonById: (id: string) => Person | undefined;
    getActivePerson: () => Person | undefined;
}

const PeopleContext = createContext<PeopleContextType | undefined>(undefined);

// Provider
export function PeopleProvider({ children }: { children: ReactNode }) {
    const [state, dispatch] = useReducer(peopleReducer, initialState);

    const getPersonById = (id: string) => state.people.find((p) => p.id === id);

    const getActivePerson = () =>
        state.activePerson ? getPersonById(state.activePerson) : undefined;

    return (
        <PeopleContext.Provider
            value={{ state, dispatch, getPersonById, getActivePerson }}
        >
            {children}
        </PeopleContext.Provider>
    );
}

// Hook
export function usePeopleContext() {
    const context = useContext(PeopleContext);
    if (context === undefined) {
        throw new Error('usePeopleContext must be used within a PeopleProvider');
    }
    return context;
}

// Export action creators for convenience
export const peopleActions = {
    addPerson: (name: string): PeopleAction => ({
        type: 'ADD_PERSON',
        payload: name,
    }),
    removePerson: (id: string): PeopleAction => ({
        type: 'REMOVE_PERSON',
        payload: id,
    }),
    updatePerson: (id: string, updates: Partial<Person>): PeopleAction => ({
        type: 'UPDATE_PERSON',
        payload: { id, updates },
    }),
    setActivePerson: (id: string | null): PeopleAction => ({
        type: 'SET_ACTIVE_PERSON',
        payload: id,
    }),
    reset: (): PeopleAction => ({ type: 'RESET' }),
};
