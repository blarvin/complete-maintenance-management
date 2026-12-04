import { For, Show, createSignal } from 'solid-js';
import { getKindManifest } from '../../kinds/registry';
import type { Kind } from '../../data/models';
import type { ChildType } from '../../data/services/childTypes';
import type { CreateChoice } from './types';
import styles from './CreateNodeButton.module.css';

export type { CreateChoice } from './types';

export type CreateNodeButtonProps = {
    variant: 'root' | 'child';
    /**
     * The re-root kinds this create surface may mint — the parent's admitted
     * kinds (`reRootCreateKindsFor`) at a branch, the full universe at root.
     * Empty → render nothing (a content-free lens offers no "Add").
     */
    availableKinds: Kind[];
    /**
     * What the place's children already are (`useChildTypes`): offered above the
     * kinds, most used first, and the default choice when there are any — so a
     * crew's button reads "+ Add Staff" without a tap. Types whose kind this
     * place does not admit are dropped.
     */
    types?: readonly ChildType[];
    /** Receives the chosen kind, and the type when a type was chosen. */
    onClick?: (choice: CreateChoice) => void;
    /**
     * Offered but not yet usable — storage is still initializing, so there is no
     * command bus for the Create this opens to reach. Shown disabled rather than
     * withheld: the affordance is where the reader expects it and arrives a beat
     * later, where a button that pops into existence reads as a glitch.
     */
    disabled?: boolean;
};

type Option = { value: string; choice: CreateChoice; label: string };

export const CreateNodeButton = (props: CreateNodeButtonProps) => {
    const typeOptions = (): Option[] =>
        (props.types ?? [])
            .filter((t) => props.availableKinds.includes(t.kind))
            .map((t) => ({ value: `type:${t.kind}:${t.typeOf}`, choice: { kind: t.kind, typeOf: t.typeOf }, label: t.typeOf }));
    const kindOptions = (): Option[] =>
        props.availableKinds.map((k) => ({ value: `kind:${k}`, choice: { kind: k }, label: getKindManifest(k).pickerLabel }));
    const allOptions = () => [...typeOptions(), ...kindOptions()];

    // The user's pick, if any; otherwise the default follows the data as types
    // arrive (the first type, else the first kind). A pick that disappears (its
    // type was renamed away) falls back to the default.
    const [picked, setPicked] = createSignal<string | null>(null);
    const selected = (): Option | undefined => {
        const all = allOptions();
        return all.find((o) => o.value === picked()) ?? all[0];
    };

    /** The button's words: the type's own name, a kind's label, or the asset default. */
    const label = (): string => {
        const o = selected();
        const noun = !o ? null : o.choice.typeOf ?? (o.choice.kind === 'node' ? null : o.label);
        if (props.variant === 'root') return noun ? `Create New ${noun}` : 'Create New Asset';
        return noun ? `Add ${noun}` : 'Add Sub-Asset';
    };

    const handleClick = () => {
        if (props.disabled) return;
        const o = selected();
        props.onClick?.(o ? o.choice : { kind: 'node' });
    };

    // Shown only when there's a real choice; otherwise the lone option is implied by the button.
    const picker = () => (
        <Show when={allOptions().length > 1}>
            <select
                class={styles.kindPicker}
                value={selected()?.value}
                onChange={(e) => setPicked(e.currentTarget.value)}
                aria-label="What to create"
            >
                <Show
                    when={typeOptions().length > 0}
                    fallback={<For each={kindOptions()}>{(o) => <option value={o.value}>{o.label}</option>}</For>}
                >
                    <optgroup label="Here">
                        <For each={typeOptions()}>{(o) => <option value={o.value}>{o.label}</option>}</For>
                    </optgroup>
                    <optgroup label="Kinds">
                        <For each={kindOptions()}>{(o) => <option value={o.value}>{o.label}</option>}</For>
                    </optgroup>
                </Show>
            </select>
        </Show>
    );

    // A content-free lens admits nothing — offer no create surface at all.
    return (
        <Show when={props.availableKinds.length > 0}>
            <Show when={props.variant === 'root'}>
                <div class={styles.createRow}>
                    {picker()}
                    <button
                        type="button"
                        classList={{ [styles.createNode]: true, 'no-caret': true }}
                        onClick={handleClick}
                        disabled={props.disabled}
                        aria-label={label()}
                    >
                        {label()}
                    </button>
                </div>
            </Show>

            <Show when={props.variant === 'child'}>
                <div class={styles.createRow}>
                    {picker()}
                    <button
                        type="button"
                        classList={{
                            [styles.createNode]: true,
                            [styles.createNodeChild]: true,
                            'no-caret': true,
                        }}
                        onClick={handleClick}
                        disabled={props.disabled}
                        aria-label={label()}
                    >
                        + {label()}
                    </button>
                </div>
            </Show>
        </Show>
    );
};
