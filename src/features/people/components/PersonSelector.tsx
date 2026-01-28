'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Person } from '@/types';
import { PersonAvatar } from './PersonAvatar';
import { Button, Input, Card } from '@/components/ui';

interface PersonSelectorProps {
    people: Person[];
    activePerson: string | null;
    onAddPerson: (name: string) => void;
    onRemovePerson: (id: string) => void;
    onSelectPerson: (id: string) => void;
}

export function PersonSelector({
    people,
    activePerson,
    onAddPerson,
    onRemovePerson,
    onSelectPerson,
}: PersonSelectorProps) {
    const [newName, setNewName] = useState('');
    const [isAdding, setIsAdding] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newName.trim()) {
            onAddPerson(newName.trim());
            setNewName('');
            setIsAdding(false);
        }
    };

    return (
        <Card variant="glass" padding="md">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">People</h3>
                <span className="text-sm text-gray-400">{people.length} added</span>
            </div>

            {/* People list */}
            <div className="flex flex-wrap gap-3 mb-4">
                <AnimatePresence mode="popLayout">
                    {people.map((person) => (
                        <motion.div
                            key={person.id}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            className="flex flex-col items-center gap-1"
                        >
                            <PersonAvatar
                                person={person}
                                isActive={activePerson === person.id}
                                onClick={() => onSelectPerson(person.id)}
                                showRemove
                                onRemove={() => onRemovePerson(person.id)}
                            />
                            <span
                                className="text-xs font-medium max-w-[60px] truncate"
                                style={{ color: activePerson === person.id ? person.color : '#9CA3AF' }}
                            >
                                {person.name}
                            </span>
                        </motion.div>
                    ))}
                </AnimatePresence>

                {/* Add button */}
                {!isAdding && (
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setIsAdding(true)}
                        className="w-10 h-10 rounded-full border-2 border-dashed border-gray-600 flex items-center justify-center text-gray-400 hover:border-violet-500 hover:text-violet-400 transition-colors"
                    >
                        <svg
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 4v16m8-8H4"
                            />
                        </svg>
                    </motion.button>
                )}
            </div>

            {/* Add person form */}
            <AnimatePresence>
                {isAdding && (
                    <motion.form
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        onSubmit={handleSubmit}
                        className="flex gap-2"
                    >
                        <Input
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                            placeholder="Enter name"
                            autoFocus
                            className="flex-1"
                        />
                        <Button type="submit" size="sm" disabled={!newName.trim()}>
                            Add
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                                setIsAdding(false);
                                setNewName('');
                            }}
                        >
                            Cancel
                        </Button>
                    </motion.form>
                )}
            </AnimatePresence>

            {/* Hint */}
            {people.length > 0 && !isAdding && (
                <p className="text-xs text-gray-500 mt-2">
                    Select a person, then tap items to assign them
                </p>
            )}

            {people.length === 0 && !isAdding && (
                <p className="text-sm text-gray-400 text-center py-2">
                    Add people to start splitting the bill
                </p>
            )}
        </Card>
    );
}
