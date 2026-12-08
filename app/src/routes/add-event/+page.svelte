<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { tick } from 'svelte';
	import { ArrowRight } from '@lucide/svelte';
	import TicketFrame from '#lib/components/ui/TicketFrame.svelte';
	import FormField from '#lib/components/ui/FormField.svelte';
	import { IMAGE, LIMITS } from '#lib/submission.js';
	import { todayKey } from '#lib/utils/dates.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	let sending = $state(false);
	let summary = $state<HTMLElement>();
	let thanks = $state<HTMLElement>();

	const values = $derived(form?.values);
	const errors = $derived(form?.errors ?? {});
	const errorList = $derived(Object.entries(errors) as [string, string][]);

	const input =
		'w-full border border-ink bg-white px-3 py-2.5 text-base text-ink placeholder:text-ink-soft/60 focus:outline-2 focus:outline-offset-2 focus:outline-ink aria-invalid:border-error aria-invalid:bg-error/5';
</script>

<svelte:head>
	<title>Add your event – NOW Aarhus</title>
	<meta
		name="description"
		content="Organising something in Aarhus? Send us your event. We review every submission before it appears in the calendar."
	/>
</svelte:head>

<main class="bg-paper px-(--gutter) py-12 md:py-20">
	<div class="mx-auto flex max-w-4xl flex-col gap-10">
		<header class="flex flex-col gap-4">
			<h1 class="text-h1">
				Add your event.
				<span class="block font-serif font-normal">Join the fam!</span>
			</h1>
			<p class="max-w-prose text-h3">
				Something happening in Aarhus that more people should know about? Tell us, and we’ll take a
				look before it goes into the calendar.
			</p>
		</header>

		{#if form?.success}
			<div
				bind:this={thanks}
				tabindex="-1"
				class="flex flex-col items-start gap-6 border border-ink bg-butter p-8 md:p-12"
			>
				<h2 class="text-h2">Thank you! <span class="font-serif font-normal">We got it.</span></h2>
				<p class="max-w-prose">
					We read every event and reply by email if we have questions. Approved events show up in
					the weekly calendar.
				</p>
				<a
					href={resolve('/')}
					class="inline-flex items-center gap-2 text-button underline-offset-4 hover:underline"
				>
					Back to the calendar <ArrowRight size={16} aria-hidden="true" />
				</a>
			</div>
		{:else}
			<TicketFrame>
				<form
					method="POST"
					enctype="multipart/form-data"
					novalidate
					class="flex flex-col gap-10 px-6 py-10 md:px-12 md:py-14"
					use:enhance={() => {
						sending = true;
						return async ({ update, result }) => {
							await update({ reset: false });
							sending = false;
							await tick();
							if (result.type === 'failure') summary?.focus();
							if (result.type === 'success') thanks?.focus();
						};
					}}
				>
					{#if errorList.length}
						<div
							bind:this={summary}
							tabindex="-1"
							role="alert"
							class="flex flex-col gap-2 border border-error bg-error/5 p-4"
						>
							<h2 class="text-button">
								Please check {errorList.length === 1 ? 'one field' : `${errorList.length} fields`}:
							</h2>
							<ul class="flex list-disc flex-col gap-1 pl-5 text-details">
								{#each errorList as [field, message] (field)}
									<li><a href="#{field}" class="underline">{message}</a></li>
								{/each}
							</ul>
						</div>
					{/if}

					<fieldset class="flex flex-col gap-6">
						<legend class="mb-6 text-eyebrow">The event</legend>

						<FormField
							id="title"
							label="Title"
							hint="Max {LIMITS.title} characters. Write it normally – no CAPS LOCK."
							error={errors.title}
							required
						>
							{#snippet children(field)}
								<input
									{...field}
									name="title"
									type="text"
									maxlength={LIMITS.title}
									required
									value={values?.title ?? ''}
									class={input}
								/>
							{/snippet}
						</FormField>

						<fieldset
							id="categories"
							tabindex="-1"
							aria-describedby={errors.categories ? 'categories-error' : 'categories-hint'}
							class="flex flex-col gap-1.5"
						>
							<legend class="text-button">Type of event</legend>
							<p id="categories-hint" class="text-meta text-ink-soft">Choose one or more.</p>
							<div class="mt-1 flex flex-wrap gap-2">
								{#each data.categories as category (category)}
									<label
										class="flex cursor-pointer items-center gap-2 border border-ink bg-white px-3 py-2 has-checked:bg-butter has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink"
									>
										<input
											name="categories"
											type="checkbox"
											value={category}
											checked={values?.categories.includes(category) ?? false}
											aria-invalid={!!errors.categories}
											class="size-4 cursor-pointer accent-ink"
										/>
										{category}
									</label>
								{/each}
							</div>
							{#if errors.categories}
								<p id="categories-error" class="text-details text-error">{errors.categories}</p>
							{/if}
						</fieldset>

						<div class="grid gap-6 sm:grid-cols-2">
							<FormField id="date" label="Date" error={errors.date} required>
								{#snippet children(field)}
									<input
										{...field}
										name="date"
										type="date"
										min={todayKey()}
										required
										value={values?.date ?? ''}
										class={input}
									/>
								{/snippet}
							</FormField>
							<FormField id="time" label="Starts at" error={errors.time} required>
								{#snippet children(field)}
									<input
										{...field}
										name="time"
										type="time"
										required
										value={values?.time ?? ''}
										class={input}
									/>
								{/snippet}
							</FormField>
						</div>

						<div class="grid gap-6 sm:grid-cols-[2fr_1fr]">
							<FormField id="venue" label="Venue" error={errors.venue} required>
								{#snippet children(field)}
									<input
										{...field}
										name="venue"
										type="text"
										maxlength={LIMITS.venue}
										autocomplete="off"
										required
										value={values?.venue ?? ''}
										class={input}
									/>
								{/snippet}
							</FormField>
							<FormField id="city" label="City" error={errors.city} required>
								{#snippet children(field)}
									<input
										{...field}
										name="city"
										type="text"
										maxlength={LIMITS.city}
										autocomplete="address-level2"
										required
										value={values?.city ?? 'Aarhus'}
										class={input}
									/>
								{/snippet}
							</FormField>
						</div>

						<FormField
							id="url"
							label="Link to the event"
							hint="Tickets, Facebook event or website."
							error={errors.url}
						>
							{#snippet children(field)}
								<input
									{...field}
									name="url"
									type="url"
									inputmode="url"
									placeholder="https://"
									maxlength={LIMITS.url}
									value={values?.url ?? ''}
									class={input}
								/>
							{/snippet}
						</FormField>

						<FormField
							id="description"
							label="Short description"
							hint="Shown under the title in the calendar. Max {LIMITS.description} characters."
							error={errors.description}
						>
							{#snippet children(field)}
								<textarea
									{...field}
									name="description"
									rows="3"
									maxlength={LIMITS.description}
									class={[input, 'resize-y']}>{values?.description ?? ''}</textarea
								>
							{/snippet}
						</FormField>

						<div class="grid gap-6 sm:grid-cols-[2fr_1fr]">
							<FormField
								id="image"
								label="Image"
								hint="JPG, PNG or WebP. Max 10 MB. Landscape works best."
								error={errors.image}
							>
								{#snippet children(field)}
									<input
										{...field}
										name="image"
										type="file"
										accept={IMAGE.accept}
										class={[
											input,
											'cursor-pointer file:mr-3 file:cursor-pointer file:border file:border-ink file:bg-paper file:px-3 file:py-1'
										]}
									/>
								{/snippet}
							</FormField>
							<FormField
								id="imageCredit"
								label="Photo credit"
								hint="Who took the photo?"
								error={errors.imageCredit}
							>
								{#snippet children(field)}
									<input
										{...field}
										name="imageCredit"
										type="text"
										maxlength={LIMITS.imageCredit}
										value={values?.imageCredit ?? ''}
										class={input}
									/>
								{/snippet}
							</FormField>
						</div>
					</fieldset>

					<fieldset class="flex flex-col gap-6 dashed-t pt-10">
						<legend class="sr-only">About you</legend>
						<p aria-hidden="true" class="-mt-4 mb-2 text-eyebrow">About you</p>

						<div class="grid gap-6 sm:grid-cols-2">
							<FormField id="name" label="Your name" error={errors.name} required>
								{#snippet children(field)}
									<input
										{...field}
										name="name"
										type="text"
										maxlength={LIMITS.name}
										autocomplete="name"
										required
										value={values?.name ?? ''}
										class={input}
									/>
								{/snippet}
							</FormField>
							<FormField
								id="email"
								label="Email"
								hint="Only used if we have questions."
								error={errors.email}
								required
							>
								{#snippet children(field)}
									<input
										{...field}
										name="email"
										type="email"
										autocomplete="email"
										required
										value={values?.email ?? ''}
										class={input}
									/>
								{/snippet}
							</FormField>
						</div>

						<div class="flex flex-col gap-1.5">
							<label class="flex cursor-pointer items-start gap-3">
								<input
									id="consent"
									name="consent"
									type="checkbox"
									required
									checked={values?.consent ?? false}
									aria-invalid={!!errors.consent}
									aria-describedby={errors.consent ? 'consent-error' : undefined}
									class="mt-0.5 size-5 shrink-0 cursor-pointer accent-ink"
								/>
								<span>
									The information is correct, I have the right to share the image, and NOW may
									contact me about the event.
								</span>
							</label>
							{#if errors.consent}
								<p id="consent-error" class="pl-8 text-details text-error">{errors.consent}</p>
							{/if}
						</div>

						<!-- Spam-fælde: skjult for mennesker, udfyldes kun af robotter -->
						<div aria-hidden="true" class="absolute -left-[9999px]">
							<label>
								Website <input name="website" type="text" tabindex="-1" autocomplete="off" />
							</label>
						</div>
					</fieldset>

					<button
						type="submit"
						disabled={sending}
						class="inline-flex cursor-pointer items-center gap-2 self-start rounded-full border border-ink bg-ink px-8 py-4 text-[clamp(1.25rem,2vw,28px)] leading-none text-white transition duration-200 hover:-rotate-1 hover:bg-pink hover:text-ink disabled:cursor-wait disabled:opacity-60 motion-reduce:transition-none motion-reduce:hover:rotate-0"
					>
						{sending ? 'Sending…' : 'Let’s go'}
						<ArrowRight size={22} aria-hidden="true" />
					</button>
				</form>
			</TicketFrame>
		{/if}
	</div>
</main>
