<!--
	Månedens spørgsmål: godkendte læsersvar til venstre, formular til højre.
	Svar gemmes med status 'new' og vises først, når en redaktør har godkendt dem i CMS'et.
-->
<script lang="ts">
	import { enhance } from '$app/forms';
	import { tick } from 'svelte';
	import { ArrowRight } from '@lucide/svelte';
	import FormField from '#lib/components/ui/FormField.svelte';
	import { ANSWER_LIMITS, type AnswerErrors, type AnswerValues } from '#lib/answer.js';
	import type { ReaderAnswer, SplitHeading } from '#lib/types.js';

	type FormResult = {
		success?: boolean;
		values?: Partial<AnswerValues>;
		errors?: AnswerErrors;
	} | null;

	let {
		question,
		answers,
		form
	}: { question: SplitHeading; answers: ReaderAnswer[]; form: FormResult } = $props();

	let sending = $state(false);
	let typed = $state<number | null>(null);
	let thanks = $state<HTMLElement>();
	let summary = $state<HTMLElement>();

	const values = $derived(form?.values);
	const errors = $derived(form?.errors ?? {});
	const used = $derived(typed ?? values?.answer?.length ?? 0);

	// Svarene skifter farve og hælder lidt, som sedler på en opslagstavle
	const notes = [
		'bg-pink -rotate-2',
		'bg-butter rotate-1',
		'bg-sky -rotate-1',
		'bg-white rotate-2'
	];

	const input =
		'w-full border border-ink bg-white px-3 py-2.5 text-base text-ink placeholder:text-ink-soft/60 focus:outline-2 focus:outline-offset-2 focus:outline-ink aria-invalid:border-error aria-invalid:bg-error/5';

	function signature(answer: ReaderAnswer) {
		return [answer.name || 'Anonymous', answer.area].filter(Boolean).join(', ');
	}
</script>

<section aria-labelledby="question-heading" class="bg-paper dashed-y px-(--gutter) py-16 lg:py-24">
	<div class="container-content flex flex-col gap-10 lg:gap-14">
		<div class="flex flex-col gap-4">
			<p class="text-eyebrow">Question of the month</p>
			<h2 id="question-heading" class="text-h2">
				{question.text} <span class="font-serif font-normal">{question.accent}</span>
			</h2>
		</div>

		<div class="grid items-start gap-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-16">
			{#if answers.length}
				<ul class="grid items-start gap-5 sm:grid-cols-2" aria-label="Answers from readers">
					{#each answers as answer, i (answer.id)}
						<li>
							<figure
								class={['rounded-2xl border border-dashed border-ink p-5', notes[i % notes.length]]}
							>
								<blockquote class="text-h3-accent">“{answer.answer}”</blockquote>
								<figcaption class="mt-3 text-details">{signature(answer)}</figcaption>
							</figure>
						</li>
					{/each}
				</ul>
			{:else}
				<p class="rounded-2xl border border-dashed border-ink p-8 text-h3-accent">
					No answers yet. Be the first: the best ones are shown right here.
				</p>
			{/if}

			{#if form?.success}
				<div
					bind:this={thanks}
					tabindex="-1"
					class="flex flex-col gap-3 border border-ink bg-butter p-8"
				>
					<p class="text-h3-accent">Thank you.</p>
					<p>An editor reads every answer. The best ones are shown here on the Editorial.</p>
				</div>
			{:else}
				<form
					method="POST"
					action="?/answer"
					novalidate
					class="relative flex flex-col gap-6 border border-ink bg-white p-6 md:p-8"
					use:enhance={() => {
						sending = true;
						return async ({ update, result }) => {
							await update({ reset: false, invalidateAll: false });
							sending = false;
							await tick();
							if (result.type === 'failure') summary?.focus();
							if (result.type === 'success') thanks?.focus();
						};
					}}
				>
					{#if Object.keys(errors).length}
						<p bind:this={summary} tabindex="-1" role="alert" class="text-details text-error">
							Please check the fields marked below.
						</p>
					{/if}

					<FormField
						id="answer"
						label="Your answer"
						hint="In a sentence or two. Max {ANSWER_LIMITS.answer} characters."
						error={errors.answer}
						required
					>
						{#snippet children(field)}
							<textarea
								{...field}
								name="answer"
								rows="4"
								maxlength={ANSWER_LIMITS.answer}
								required
								oninput={(e) => (typed = e.currentTarget.value.length)}
								class={[input, 'resize-y']}>{values?.answer ?? ''}</textarea
							>
							<p class="self-end text-meta text-ink-soft" aria-live="polite">
								{used} / {ANSWER_LIMITS.answer}
							</p>
						{/snippet}
					</FormField>

					<div class="grid gap-6 sm:grid-cols-2">
						<FormField id="answer-name" label="First name" error={errors.name}>
							{#snippet children(field)}
								<input
									{...field}
									name="name"
									type="text"
									autocomplete="given-name"
									maxlength={ANSWER_LIMITS.name}
									value={values?.name ?? ''}
									class={input}
								/>
							{/snippet}
						</FormField>
						<FormField id="answer-area" label="Your part of town" error={errors.area}>
							{#snippet children(field)}
								<input
									{...field}
									name="area"
									type="text"
									placeholder="Frederiksbjerg"
									maxlength={ANSWER_LIMITS.area}
									value={values?.area ?? ''}
									class={input}
								/>
							{/snippet}
						</FormField>
					</div>

					<div class="flex flex-col gap-1.5">
						<label class="flex cursor-pointer items-start gap-3 text-sm">
							<input
								id="answer-consent"
								name="consent"
								type="checkbox"
								required
								checked={values?.consent ?? false}
								aria-invalid={!!errors.consent}
								aria-describedby={errors.consent ? 'answer-consent-error' : undefined}
								class="mt-0.5 size-5 shrink-0 cursor-pointer accent-ink"
							/>
							<span>NOW may publish my answer and first name on the Editorial.</span>
						</label>
						{#if errors.consent}
							<p id="answer-consent-error" class="pl-8 text-details text-error">{errors.consent}</p>
						{/if}
					</div>

					<!-- Spam-fælde: skjult for mennesker, udfyldes kun af robotter -->
					<div aria-hidden="true" class="absolute -left-[9999px]">
						<label>
							Website <input name="website" type="text" tabindex="-1" autocomplete="off" />
						</label>
					</div>

					<button
						type="submit"
						disabled={sending}
						class="inline-flex cursor-pointer items-center gap-2 self-start rounded-full border border-ink bg-ink px-6 py-3 text-button text-white transition duration-200 hover:-rotate-1 hover:bg-pink hover:text-ink disabled:cursor-wait disabled:opacity-60 motion-reduce:transition-none motion-reduce:hover:rotate-0"
					>
						{sending ? 'Sending…' : 'Send answer'}
						<ArrowRight size={18} aria-hidden="true" />
					</button>
				</form>
			{/if}
		</div>
	</div>
</section>
