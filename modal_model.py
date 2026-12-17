import modal

app = modal.App('tib-ldm-inference')
GPU_PRIORITY = ['A10', 'L4']
cache = modal.Volume.from_name('metamine-cache', create_if_missing=True)
image = (modal.Image.debian_slim(python_version='3.11')
         .pip_install('torch==2.6.0', 'transformers==4.49.0', 'peft==0.14.0', 'accelerate==1.4.0', 'fastapi[standard]')
         .env({'HF_HOME': '/cache/huggingface'}))

@app.cls(image=image, gpu=GPU_PRIORITY, volumes={'/cache': cache},
         secrets=[modal.Secret.from_name('metamine-hf')],
         max_containers=1, scaledown_window=300, timeout=900)
class Assistant:
    @modal.enter()
    def load(self):
        import torch
        from transformers import AutoTokenizer, AutoModelForCausalLM
        from peft import PeftModel
        path = 'SDM-TIB/MetaMine'
        self.tokenizer = AutoTokenizer.from_pretrained(path, cache_dir='/cache/huggingface/hub')
        base = AutoModelForCausalLM.from_pretrained('meta-llama/Llama-3.2-3B-Instruct',
                 torch_dtype=torch.bfloat16, device_map={'': 0})
        if len(self.tokenizer) > base.get_input_embeddings().num_embeddings:
            base.resize_token_embeddings(len(self.tokenizer))
        self.model = PeftModel.from_pretrained(base, path, cache_dir='/cache/huggingface/hub').eval()
        if self.tokenizer.pad_token_id is None:
            self.tokenizer.pad_token = self.tokenizer.eos_token
        self.model.set_adapter('default')
        print('Loaded TIB-LDM on', torch.cuda.get_device_name(0))
        cache.commit()

    @modal.fastapi_endpoint(method='POST', requires_proxy_auth=True)
    def generate(self, payload: dict):
        import torch
        from fastapi import HTTPException
        messages = payload.get('messages')
        if not isinstance(messages, list) or not 1 <= len(messages) <= 16:
            raise HTTPException(400, 'Invalid conversation')
        if any(not isinstance(m, dict) or m.get('role') not in ('system','user','assistant')
               or not isinstance(m.get('content'), str) for m in messages):
            raise HTTPException(400, 'Invalid message')
        if sum(len(m['content']) for m in messages) > 50000:
            raise HTTPException(413, 'Conversation too large')
        tokens = self.tokenizer.apply_chat_template(messages, add_generation_prompt=True,
                    return_tensors='pt').to('cuda')
        if tokens.shape[1] > 16000:
            raise HTTPException(400, 'Conversation too long; start a new chat or shorten input')
        from contextlib import nullcontext
        # The publication adapter specializes in extraction. Use the instruct base for chat.
        mode = self.model.disable_adapter() if payload.get('agent') == 'graph' else nullcontext()
        with mode, torch.inference_mode():
            output = self.model.generate(tokens, max_new_tokens=2048, do_sample=False,
                        temperature=1.0, top_p=1.0, pad_token_id=self.tokenizer.pad_token_id)
        generated = output[0, tokens.shape[1]:]
        return {'text': self.tokenizer.decode(generated, skip_special_tokens=True),
                'generated_tokens': len(generated),
                'finish_reason': 'length' if len(generated) >= 2048 else 'stop'}
