<?php

namespace App\Http\Requests\Website;

use App\Website\WebsiteLook;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateWebsiteLookRequest extends FormRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'look' => ['required', Rule::enum(WebsiteLook::class)],
        ];
    }
}
